import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { EmailSender } from "../access/email.sender";

@Injectable()
export class CommunicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailSender,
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
    const message = await this.prisma.candidateMessage.create({
      data: {
        candidateId: candidate.id,
        subject: subject.trim(),
        body: body.trim(),
        createdBy,
        visibleToCandidate: true,
      },
    });
    const delivery = await this.prisma.communicationDelivery.create({
      data: {
        messageId: message.id,
        recipient: candidate.email,
        status: "PENDING",
        attemptedAt: new Date(),
      },
    });
    let deliveryStatus = "FAILED";
    try {
      await this.email.sendMessage({
        recipient: candidate.email,
        subject: message.subject,
        body: message.body,
      });
      await this.prisma.communicationDelivery.update({
        where: { id: delivery.id },
        data: { status: "SENT", deliveredAt: new Date() },
      });
      deliveryStatus = "SENT";
    } catch (error) {
      await this.prisma.communicationDelivery.update({
        where: { id: delivery.id },
        data: {
          status: "FAILED",
          errorMessage:
            error instanceof Error
              ? error.message.slice(0, 500)
              : "Unknown error",
        },
      });
    }
    await this.prisma.auditEvent.create({
      data: {
        candidateId: candidate.id,
        eventType:
          deliveryStatus === "SENT"
            ? "CANDIDATE_MESSAGE_SENT"
            : "CANDIDATE_MESSAGE_DELIVERY_FAILED",
        metadata: {
          messageId: message.id,
          deliveryId: delivery.id,
          deliveryStatus,
        },
      },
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
