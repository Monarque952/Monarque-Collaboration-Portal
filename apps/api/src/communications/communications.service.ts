import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { NotificationOutboxService } from "../notifications/notification-outbox.service";

@Injectable()
export class CommunicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly outbox: NotificationOutboxService,
  ) {}

  async sendOfficialMessage(
    reference: string,
    subject: string,
    body: string,
    createdBy: string,
  ) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: { id: true, email: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    const message = await this.prisma.$transaction(async (tx) => {
      const createdMessage = await tx.candidateMessage.create({
        data: {
          candidateId: candidate.id,
          subject: subject.trim(),
          body: body.trim(),
          createdBy,
          visibleToCandidate: true,
        },
      });
      const delivery = await tx.communicationDelivery.create({
        data: {
          messageId: createdMessage.id,
          recipient: candidate.email,
          status: "PENDING",
          attemptedAt: new Date(),
        },
      });
      await this.outbox.enqueue(
        {
          idempotencyKey: `message:${createdMessage.id}`,
          eventType: "CANDIDATE_MESSAGE_CREATED",
          candidateId: candidate.id,
          recipient: candidate.email,
          templateKey: "official-message",
          payload: {
            messageId: createdMessage.id,
            deliveryId: delivery.id,
            candidateReference: reference,
            subject: createdMessage.subject,
            body: createdMessage.body,
          },
        },
        tx,
      );
      await tx.auditEvent.create({
        data: {
          candidateId: candidate.id,
          eventType: "CANDIDATE_MESSAGE_QUEUED",
          metadata: {
            messageId: createdMessage.id,
            deliveryId: delivery.id,
            deliveryStatus: "PENDING",
          },
        },
      });
      return createdMessage;
    });
    return message;
  }

  listForCandidate(candidateId: string, reference: string) {
    return this.prisma.candidateMessage.findMany({
      where: {
        candidateId,
        candidate: { reference },
        visibleToCandidate: true,
      },
      select: { id: true, subject: true, body: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
  }
}
