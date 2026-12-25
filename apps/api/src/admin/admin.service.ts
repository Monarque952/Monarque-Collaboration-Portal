import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CandidateStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AdminListDto } from "./dto/admin-list.dto";
import { AdminRole } from "./admin.guard";

const FINAL_STATUSES = new Set<CandidateStatus>([
  CandidateStatus.NOT_SELECTED,
  CandidateStatus.COLLABORATION_PROPOSED,
  CandidateStatus.ARCHIVED,
]);

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  list(filters: AdminListDto) {
    return this.prisma.candidate.findMany({
      where: {
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.city ? { city: filters.city } : {}),
        ...(filters.primaryDomain
          ? { applications: { some: { primaryDomain: filters.primaryDomain } } }
          : {}),
      },
      include: { applications: true, files: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async get(reference: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      include: {
        applications: true,
        consents: true,
        files: true,
        auditEvents: { orderBy: { occurredAt: "desc" } },
        notes: { orderBy: { createdAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    return candidate;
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
