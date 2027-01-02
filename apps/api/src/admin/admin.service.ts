import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from "@nestjs/common";
import { CandidateStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { GoogleDriveStorage } from "../storage/google-drive.storage";
import { serializeCandidateFile } from "../files/candidate-file-serialization";
import { AdminListDto } from "./dto/admin-list.dto";
import { AdminRole } from "./admin.guard";
import { NotificationOutboxService } from "../notifications/notification-outbox.service";
import {
  candidateStatusMessage,
  isNotifiableCandidateStatus,
} from "../notifications/notification-policy";
import {
  getAllowedNextStatuses,
  getStatusTransitionRule,
  STATUS_TRANSITION_RULE_VERSION,
} from "./status-transition-rules";

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly drive: GoogleDriveStorage,
    @Optional() private readonly outbox?: NotificationOutboxService,
  ) {}

  async list(filters: AdminListDto) {
    const candidates = await this.prisma.candidate.findMany({
      where: {
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.city ? { city: filters.city } : {}),
        ...(filters.primaryDomain
          ? { applications: { some: { primaryDomain: filters.primaryDomain } } }
          : {}),
      },
      include: {
        applications: true,
        files: true,
        assessmentInvitations: { select: { status: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return candidates.map((candidate) => ({
      ...candidate,
      ...(Array.isArray(candidate.files)
        ? { files: candidate.files.map(serializeCandidateFile) }
        : {}),
    }));
  }

  async get(reference: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      include: {
        applications: true,
        consents: true,
        files: true,
        messages: {
          include: { deliveries: { orderBy: { createdAt: "desc" } } },
          orderBy: { createdAt: "desc" },
        },
        assessmentInvitations: {
          include: {
            template: { include: { exercises: true } },
            submissions: { orderBy: { submittedAt: "desc" } },
            observations: { orderBy: { createdAt: "desc" } },
          },
          orderBy: { createdAt: "desc" },
        },
        auditEvents: { orderBy: { occurredAt: "desc" } },
        notes: { orderBy: { createdAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    return {
      ...candidate,
      ...(Array.isArray(candidate.files)
        ? { files: candidate.files.map(serializeCandidateFile) }
        : {}),
    };
  }

  async getStatusOptions(reference: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: { status: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");

    return {
      currentStatus: candidate.status,
      ruleVersion: STATUS_TRANSITION_RULE_VERSION,
      options: getAllowedNextStatuses(candidate.status)
        .map((status) => getStatusTransitionRule(candidate.status, status))
        .filter(
          (option): option is NonNullable<typeof option> => option !== null,
        ),
    };
  }

  async downloadFile(reference: string, fileId: string) {
    const file = await this.prisma.candidateFile.findFirst({
      where: {
        id: fileId,
        candidate: { reference },
        status: "AVAILABLE",
      },
      select: { id: true, driveFileId: true, fileName: true, mimeType: true },
    });
    if (!file?.driveFileId) throw new NotFoundException("Fichier introuvable");
    return {
      ...file,
      download: await this.drive.downloadCandidateFile(file.driveFileId),
    };
  }

  async updateStatus(
    reference: string,
    status: CandidateStatus,
    changedBy: string,
    role: AdminRole,
    reason?: string,
    idempotencyKey?: string,
  ) {
    const normalizedReason = reason?.trim() || undefined;
    const normalizedIdempotencyKey = idempotencyKey?.trim() || undefined;
    if (normalizedIdempotencyKey && normalizedIdempotencyKey.length > 200) {
      throw new BadRequestException(
        "La clé d’idempotence ne peut pas dépasser 200 caractères",
      );
    }

    try {
      const transition = await this.prisma.$transaction(
        async (tx) => {
          if (normalizedIdempotencyKey) {
            const previous = await tx.candidateStatusHistory.findUnique({
              where: { idempotencyKey: normalizedIdempotencyKey },
            });
            if (previous) {
              const previousCandidate = await tx.candidate.findUnique({
                where: { id: previous.candidateId },
                select: { reference: true },
              });
              if (
                !previousCandidate ||
                previousCandidate.reference !== reference ||
                previous.toStatus !== status
              ) {
                throw new ConflictException(
                  "La clé d’idempotence est déjà utilisée pour une autre transition",
                );
              }
              return {
                reference: previousCandidate.reference,
                status: previous.toStatus,
                candidateId: undefined,
                candidateEmail: undefined,
                updatedAt: previous.createdAt,
                transitionId: previous.id,
                idempotent: true,
              };
            }
          }

          const candidate = await tx.candidate.findUnique({
            where: { reference },
            select: { id: true, reference: true, email: true, status: true },
          });
          if (!candidate)
            throw new NotFoundException("Candidature introuvable");

          const rule = getStatusTransitionRule(candidate.status, status);
          if (!rule) {
            throw new ConflictException(
              `Transition de ${candidate.status} vers ${status} interdite`,
            );
          }
          if (!rule.allowedRoles.includes(role)) {
            throw new ForbiddenException(
              "Seul le décideur final peut appliquer ce statut",
            );
          }
          if (rule.requiresReason && !normalizedReason) {
            throw new BadRequestException(
              "Un motif est obligatoire pour cette transition",
            );
          }

          const updated = await tx.candidate.updateMany({
            where: { id: candidate.id, status: candidate.status },
            data: { status },
          });
          if (updated.count !== 1) {
            throw new ConflictException(
              "La candidature a été modifiée par une autre opération",
            );
          }

          const history = await tx.candidateStatusHistory.create({
            data: {
              candidateId: candidate.id,
              fromStatus: candidate.status,
              toStatus: status,
              changedBy,
              changedByRole: role,
              ruleVersion: rule.version,
              idempotencyKey: normalizedIdempotencyKey,
              reason: normalizedReason,
            },
          });
          await tx.auditEvent.create({
            data: {
              candidateId: candidate.id,
              eventType: "CANDIDATE_STATUS_CHANGED",
              metadata: {
                fromStatus: candidate.status,
                toStatus: status,
                changedBy,
                changedByRole: role,
                ruleVersion: rule.version,
                idempotencyKey: normalizedIdempotencyKey,
              },
            },
          });
          const updatedCandidate = await tx.candidate.findUnique({
            where: { id: candidate.id },
            select: { reference: true, status: true, updatedAt: true },
          });
          if (!updatedCandidate) {
            throw new NotFoundException(
              "Candidature introuvable après transition",
            );
          }
          return {
            ...updatedCandidate,
            candidateId: candidate.id,
            candidateEmail: candidate.email,
            updatedAt: history.createdAt,
            transitionId: history.id,
            idempotent: false,
          };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      if (
        this.outbox &&
        !transition.idempotent &&
        isNotifiableCandidateStatus(status) &&
        transition.candidateId &&
        transition.candidateEmail
      ) {
        const message = candidateStatusMessage(status);
        await this.outbox.enqueue({
          idempotencyKey: `status:${transition.transitionId}`,
          eventType: "CANDIDATE_STATUS_CHANGED",
          candidateId: transition.candidateId,
          recipient: transition.candidateEmail,
          templateKey: "candidate-status",
          payload: {
            candidateReference: transition.reference,
            status,
            subject: message.subject,
            body: message.body,
            portalUrl: process.env.WEB_ORIGIN?.split(",")[0]?.trim()
              ? `${process.env.WEB_ORIGIN!.split(",")[0]!.trim().replace(/\/$/, "")}/espace-candidat`
              : undefined,
          },
        });
        await this.prisma.auditEvent?.create({
          data: {
            candidateId: transition.candidateId,
            eventType: "CANDIDATE_STATUS_NOTIFICATION_QUEUED",
            metadata: { transitionId: transition.transitionId, status },
          },
        });
      }
      const {
        candidateId: _candidateId,
        candidateEmail: _candidateEmail,
        ...publicTransition
      } = transition;
      return publicTransition;
    } catch (error) {
      const prismaError = error as { code?: string };
      if (prismaError.code === "P2034") {
        throw new ConflictException(
          "La candidature a été modifiée par une autre opération ; rechargez le dossier",
        );
      }
      if (prismaError.code === "P2002" && normalizedIdempotencyKey) {
        const replay = await this.findIdempotentReplay(
          reference,
          status,
          normalizedIdempotencyKey,
        );
        if (replay) return replay;
      }
      throw error;
    }
  }

  private async findIdempotentReplay(
    reference: string,
    status: CandidateStatus,
    idempotencyKey: string,
  ) {
    const previous = await this.prisma.candidateStatusHistory.findUnique({
      where: { idempotencyKey },
    });
    if (!previous) return null;

    const candidate = await this.prisma.candidate.findUnique({
      where: { id: previous.candidateId },
      select: { reference: true },
    });
    if (
      !candidate ||
      candidate.reference !== reference ||
      previous.toStatus !== status
    ) {
      throw new ConflictException(
        "La clé d’idempotence est déjà utilisée pour une autre transition",
      );
    }
    return {
      reference: candidate.reference,
      status: previous.toStatus,
      updatedAt: previous.createdAt,
      transitionId: previous.id,
      idempotent: true,
    };
  }

  createNote(reference: string, author: string, body: string) {
    return this.prisma.candidate
      .findUnique({ where: { reference }, select: { id: true } })
      .then((candidate) => {
        if (!candidate) throw new NotFoundException("Candidature introuvable");
        return this.prisma.candidateNote.create({
          data: { candidateId: candidate.id, author, body: body.trim() },
        });
      });
  }
}
