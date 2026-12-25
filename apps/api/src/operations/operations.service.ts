import { Injectable } from "@nestjs/common";
import { CandidateStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

const RETENTION_MS = 24 * 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class OperationsService {
  constructor(private readonly prisma: PrismaService) {}

  listFailedUploads() {
    return this.prisma.candidateFile.findMany({
      where: { status: "UPLOAD_FAILED" },
      orderBy: { updatedAt: "asc" },
    });
  }

  async cleanExpiredAccessRecords(now = new Date()) {
    const [codes, sessions] = await Promise.all([
      this.prisma.candidateAccessCode.deleteMany({
        where: { expiresAt: { lt: now } },
      }),
      this.prisma.candidateSession.deleteMany({
        where: { expiresAt: { lt: now } },
      }),
    ]);
    return { accessCodes: codes.count, sessions: sessions.count };
  }

  listRetentionCandidates(now = new Date()) {
    const cutoff = new Date(now.getTime() - RETENTION_MS);
    return this.prisma.candidate.findMany({
      where: {
        createdAt: { lt: cutoff },
        status: {
          in: [
            CandidateStatus.NOT_SELECTED,
            CandidateStatus.TO_RECONTACT,
            CandidateStatus.ARCHIVED,
          ],
        },
        deletionRequestedAt: null,
      },
      select: { id: true, reference: true, status: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
  }
}
