import { Injectable, Optional } from "@nestjs/common";
import { CandidateStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { serializeCandidateFile } from "../files/candidate-file-serialization";
import { NotificationOutboxService } from "../notifications/notification-outbox.service";

function retentionCutoff(now: Date): Date {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - 24);
  return cutoff;
}

@Injectable()
export class OperationsService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly outbox?: NotificationOutboxService,
  ) {}

  async listFailedUploads() {
    const files = await this.prisma.candidateFile.findMany({
      where: { status: "UPLOAD_FAILED" },
      orderBy: { updatedAt: "asc" },
    });
    return files.map(serializeCandidateFile);
  }

  listFailedCommunications() {
    return this.prisma.communicationDelivery.findMany({
      where: { status: "FAILED" },
      include: {
        message: {
          select: {
            subject: true,
            candidate: {
              select: { reference: true, firstName: true, lastName: true },
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async listNotificationFailures(status?: string) {
    const normalized = status?.trim().toUpperCase();
    const statuses =
      normalized === "DEAD"
        ? ["DEAD"]
        : normalized === "FAILED"
          ? ["FAILED"]
          : ["FAILED", "DEAD"];
    const jobs = await this.prisma.notificationJob.findMany({
      where: { status: { in: statuses } },
      select: {
        id: true,
        eventType: true,
        recipient: true,
        status: true,
        attemptCount: true,
        maxAttempts: true,
        lastErrorCode: true,
        lastErrorMessage: true,
        nextAttemptAt: true,
        createdAt: true,
        updatedAt: true,
        sentAt: true,
        candidate: {
          select: { reference: true, firstName: true, lastName: true },
        },
        attempts: {
          select: {
            attemptNumber: true,
            status: true,
            startedAt: true,
            finishedAt: true,
            errorCode: true,
            errorMessage: true,
          },
          orderBy: { attemptNumber: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "asc" },
    });
    return jobs;
  }

  retryNotification(jobId: string) {
    if (!this.outbox) throw new Error("Notification outbox indisponible");
    return this.outbox.retry(jobId);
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
    const cutoff = retentionCutoff(now);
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
