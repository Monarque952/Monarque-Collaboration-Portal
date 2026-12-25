import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { CandidateStatus } from "@prisma/client";
import { CreateCandidateDto } from "./dto/create-candidate.dto";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateCandidateDto } from "./dto/update-candidate.dto";
import { EmailSender } from "../access/email.sender";
import { CandidateAccessService } from "../access/candidate-access.service";

@Injectable()
export class CandidatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email?: EmailSender,
    private readonly access?: CandidateAccessService,
  ) {}

  async create(dto: CreateCandidateDto) {
    if (
      !dto.consents.some(
        (consent) => consent.kind.trim().toUpperCase() === "PROCESSING",
      )
    ) {
      throw new BadRequestException("Le consentement PROCESSING est requis");
    }
    if (!dto.nonSalaryAcknowledged) {
      throw new BadRequestException(
        "La compréhension du modèle non salarié est requise",
      );
    }
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.prisma.candidate.findFirst({
      where: {
        email: normalizedEmail,
        status: { not: CandidateStatus.WITHDRAWN },
      },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(
        "Une candidature existe déjà pour cet e-mail",
      );
    }
    const reference = await this.createUniqueReference();
    const candidate = await this.prisma.candidate.create({
      data: {
        reference,
        email: normalizedEmail,
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        phone: dto.phone?.trim(),
        ageDeclared: dto.ageDeclared,
        city: dto.city?.trim(),
        preferredCommunication: dto.preferredCommunication,
        declaredLevel: dto.declaredLevel?.trim(),
        availability: dto.availability?.trim(),
        collaborationType: dto.collaborationType?.trim(),
        summary: dto.summary.trim(),
        aiUseDeclaration: dto.aiUseDeclaration?.trim(),
        nonSalaryAcknowledged: dto.nonSalaryAcknowledged,
        applications: {
          create: {
            type: dto.applicationType ?? "SPONTANEOUS",
            primaryDomain: dto.primaryDomain.trim(),
            secondaryDomains: dto.secondaryDomains ?? [],
            portfolioUrls: dto.portfolioUrls ?? [],
            referralName: dto.referralName?.trim(),
            referralEmail: dto.referralEmail?.trim().toLowerCase(),
            profileData: dto.profileData,
          },
        },
        consents: {
          create: dto.consents.map((consent) => ({
            kind: consent.kind.trim(),
            version: consent.version.trim(),
          })),
        },
        auditEvents: {
          create: { eventType: "CANDIDATURE_RECEIVED" },
        },
      },
      select: { id: true, reference: true, status: true, createdAt: true },
    });

    const initialSession = this.access
      ? await this.access.createInitialSession(candidate.id)
      : undefined;

    if (this.email) {
      await this.email.sendApplicationReceived({
        recipient: normalizedEmail,
        candidateReference: candidate.reference,
        receivedAt: candidate.createdAt,
      });
    }

    const { id: _id, ...publicCandidate } = candidate;
    return {
      ...publicCandidate,
      initialAccessToken: initialSession?.accessToken,
      initialAccessExpiresAt: initialSession?.expiresAt,
    };
  }

  async getPublicStatus(reference: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: {
        reference: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!candidate) {
      throw new NotFoundException("Candidature introuvable");
    }

    return {
      reference: candidate.reference,
      status: candidate.status,
      receivedAt: candidate.createdAt,
      updatedAt: candidate.updatedAt,
    };
  }

  async getMine(candidateId: string, reference: string) {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: candidateId, reference },
      select: {
        reference: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        city: true,
        preferredCommunication: true,
        declaredLevel: true,
        availability: true,
        collaborationType: true,
        summary: true,
        aiUseDeclaration: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    return candidate;
  }

  async updateMine(
    candidateId: string,
    reference: string,
    dto: UpdateCandidateDto,
  ) {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: candidateId, reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    return this.prisma.candidate.update({
      where: { id: candidate.id },
      data: Object.fromEntries(
        Object.entries(dto).map(([key, value]) => [
          key,
          typeof value === "string" ? value.trim() : value,
        ]),
      ),
      select: { reference: true, updatedAt: true },
    });
  }

  async requestDeletion(candidateId: string, reference: string) {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: candidateId, reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    await this.prisma.$transaction([
      this.prisma.candidate.update({
        where: { id: candidate.id },
        data: { deletionRequestedAt: new Date() },
      }),
      this.prisma.auditEvent.create({
        data: {
          candidateId: candidate.id,
          eventType: "CANDIDATE_DELETION_REQUESTED",
        },
      }),
    ]);
    return { requested: true };
  }

  private async createUniqueReference(): Promise<string> {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const reference = `MC-${new Date().getUTCFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
      const existing = await this.prisma.candidate.findUnique({
        where: { reference },
      });
      if (!existing) return reference;
    }

    throw new Error(
      "Impossible de générer une référence de candidature unique",
    );
  }
}
