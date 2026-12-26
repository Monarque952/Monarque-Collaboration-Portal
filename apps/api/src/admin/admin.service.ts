import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CandidateStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { GoogleDriveStorage } from "../storage/google-drive.storage";
import { serializeCandidateFile } from "../files/candidate-file-serialization";
import { AdminListDto } from "./dto/admin-list.dto";
import { AdminRole } from "./admin.guard";

const FINAL_STATUSES = new Set<CandidateStatus>([
  CandidateStatus.NOT_SELECTED,
  CandidateStatus.COLLABORATION_PROPOSED,
  CandidateStatus.ARCHIVED,
]);

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly drive: GoogleDriveStorage,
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
  ) {
    if (FINAL_STATUSES.has(status) && role !== "DECISION_MAKER") {
      throw new ForbiddenException(
        "Seul le décideur final peut appliquer ce statut",
      );
    }
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: { id: true, status: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    const update = this.prisma.candidate.update({
      where: { id: candidate.id },
      data: { status },
      select: { reference: true, status: true, updatedAt: true },
    });
    const history = this.prisma.candidateStatusHistory.create({
      data: {
        candidateId: candidate.id,
        fromStatus: candidate.status,
        toStatus: status,
        changedBy,
        reason: reason?.trim(),
      },
    });
    const audit = this.prisma.auditEvent.create({
      data: {
        candidateId: candidate.id,
        eventType: "CANDIDATE_STATUS_CHANGED",
        metadata: { fromStatus: candidate.status, toStatus: status, changedBy },
      },
    });
    const [result] = await this.prisma.$transaction([update, history, audit]);
    return result;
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
