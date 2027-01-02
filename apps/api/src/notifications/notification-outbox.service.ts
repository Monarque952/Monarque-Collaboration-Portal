import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { EmailSender } from "../access/email.sender";
import { PrismaService } from "../prisma/prisma.service";
import { NotificationTemplatesService } from "./notification-templates.service";

export interface EnqueueNotificationInput {
  idempotencyKey: string;
  eventType: string;
  candidateId?: string;
  recipient: string;
  templateKey: string;
  templateVersion?: number;
  payload: Record<string, unknown>;
  maxAttempts?: number;
}

const MAX_ATTEMPTS = 5;
const STALE_LOCK_MS = 5 * 60 * 1000;

function asJson(value: Record<string, unknown>): Prisma.InputJsonValue {
  const clean = (input: unknown): unknown => {
    if (Array.isArray(input)) return input.map(clean);
    if (input && typeof input === "object") {
      return Object.fromEntries(
        Object.entries(input as Record<string, unknown>)
          .filter(([, item]) => item !== undefined)
          .map(([key, item]) => [key, clean(item)]),
      );
    }
    return input;
  };
  return clean(value) as Prisma.InputJsonValue;
}

function retryDelay(attemptNumber: number): Date {
  const seconds = Math.min(15 * 60, 30 * 2 ** Math.max(0, attemptNumber - 1));
  return new Date(Date.now() + seconds * 1000);
}

@Injectable()
export class NotificationOutboxService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailSender,
    private readonly templates: NotificationTemplatesService,
  ) {}

  async enqueue(
    input: EnqueueNotificationInput,
    client?: Prisma.TransactionClient,
  ) {
    const db = client ?? this.prisma;
    const existing = await db.notificationJob.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });
    if (existing) return existing;

    return db.notificationJob.create({
      data: {
        idempotencyKey: input.idempotencyKey,
        eventType: input.eventType,
        candidateId: input.candidateId,
        recipient: input.recipient.trim().toLowerCase(),
        templateKey: input.templateKey,
        templateVersion: input.templateVersion ?? 1,
        payload: asJson(input.payload),
        maxAttempts: input.maxAttempts ?? MAX_ATTEMPTS,
        status: "PENDING",
        nextAttemptAt: new Date(),
      },
    });
  }

  async processDue(
    limit = 10,
  ): Promise<{ claimed: number; sent: number; failed: number }> {
    await this.requeueStaleJobs();
    const jobs = await this.prisma.notificationJob.findMany({
      where: { status: "PENDING", nextAttemptAt: { lte: new Date() } },
      orderBy: { nextAttemptAt: "asc" },
      take: limit,
    });
    let claimed = 0;
    let sent = 0;
    let failed = 0;
    for (const job of jobs) {
      const claim = await this.prisma.notificationJob.updateMany({
        where: { id: job.id, status: "PENDING" },
        data: { status: "PROCESSING", lockedAt: new Date() },
      });
      if (claim.count !== 1) continue;
      claimed += 1;
      const result = await this.processClaimed(job);
      if (result === "SENT") sent += 1;
      if (result === "FAILED") failed += 1;
    }
    return { claimed, sent, failed };
  }

  async retry(jobId: string) {
    const job = await this.prisma.notificationJob.findUnique({
      where: { id: jobId },
    });
    if (!job) throw new NotFoundException("Notification introuvable");
    if (!["FAILED", "DEAD"].includes(job.status)) return job;
    return this.prisma.notificationJob.update({
      where: { id: jobId },
      data: {
        status: "PENDING",
        nextAttemptAt: new Date(),
        lockedAt: null,
        maxAttempts: Math.max(job.maxAttempts, job.attemptCount + 1),
      },
    });
  }

  private async processClaimed(job: any): Promise<"SENT" | "FAILED"> {
    const attemptNumber = Number(job.attemptCount ?? 0) + 1;
    const attempt = await this.prisma.notificationAttempt.create({
      data: { jobId: job.id, attemptNumber, status: "PROCESSING" },
    });
    try {
      const payload = (job.payload ?? {}) as Record<string, unknown>;
      const rendered = this.templates.render(
        job.templateKey,
        job.templateVersion,
        payload,
      );
      await this.email.sendNotification({
        recipient: job.recipient,
        subject: rendered.subject,
        body: rendered.body,
      });
      await this.prisma.notificationAttempt.update({
        where: { id: attempt.id },
        data: { status: "SENT", finishedAt: new Date() },
      });
      await this.updateDeliveryProjection(job, payload, "SENT");
      await this.prisma.notificationJob.update({
        where: { id: job.id },
        data: {
          status: "SENT",
          attemptCount: attemptNumber,
          lockedAt: null,
          sentAt: new Date(),
          lastErrorCode: null,
          lastErrorMessage: null,
        },
      });
      return "SENT";
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message.slice(0, 500)
          : "Erreur de notification";
      const dead = attemptNumber >= Number(job.maxAttempts ?? MAX_ATTEMPTS);
      await this.prisma.notificationAttempt.update({
        where: { id: attempt.id },
        data: {
          status: "FAILED",
          finishedAt: new Date(),
          errorMessage: message,
        },
      });
      await this.updateDeliveryProjection(
        job,
        (job.payload ?? {}) as Record<string, unknown>,
        "FAILED",
        message,
      );
      await this.prisma.notificationJob.update({
        where: { id: job.id },
        data: {
          status: dead ? "DEAD" : "PENDING",
          attemptCount: attemptNumber,
          nextAttemptAt: dead ? new Date() : retryDelay(attemptNumber),
          lockedAt: null,
          lastErrorMessage: message,
        },
      });
      return "FAILED";
    }
  }

  private async updateDeliveryProjection(
    job: any,
    payload: Record<string, unknown>,
    status: "SENT" | "FAILED",
    errorMessage?: string,
  ): Promise<void> {
    const now = new Date();
    const deliveryId =
      typeof payload.deliveryId === "string" ? payload.deliveryId : undefined;
    const reminderId =
      typeof payload.informationReminderId === "string"
        ? payload.informationReminderId
        : undefined;
    if (deliveryId) {
      await this.prisma.communicationDelivery?.update({
        where: { id: deliveryId },
        data:
          status === "SENT"
            ? { status, deliveredAt: now, errorMessage: null }
            : { status, errorMessage: errorMessage?.slice(0, 500) },
      });
    }
    if (reminderId) {
      await this.prisma.informationRequestReminder?.update({
        where: { id: reminderId },
        data:
          status === "SENT"
            ? { status, deliveredAt: now, errorMessage: null }
            : { status, errorMessage: errorMessage?.slice(0, 500) },
      });
    }
    if (job.candidateId) {
      await this.prisma.auditEvent?.create({
        data: {
          candidateId: job.candidateId,
          eventType:
            status === "SENT" ? "NOTIFICATION_SENT" : "NOTIFICATION_FAILED",
          metadata: {
            jobId: job.id,
            eventType: job.eventType,
            status,
          },
        },
      });
    }
  }

  private async requeueStaleJobs(): Promise<void> {
    await this.prisma.notificationJob.updateMany({
      where: {
        status: "PROCESSING",
        lockedAt: { lt: new Date(Date.now() - STALE_LOCK_MS) },
      },
      data: { status: "PENDING", lockedAt: null, nextAttemptAt: new Date() },
    });
  }
}
