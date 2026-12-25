import { Injectable, NotFoundException } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { CandidateStatus } from "@prisma/client";
import { CreateCandidateDto } from "./dto/create-candidate.dto";
import { PrismaService } from "../prisma/prisma.service";

const PUBLIC_STATUSES = new Set<CandidateStatus>([
  CandidateStatus.RECEIVED,
  CandidateStatus.IN_REVIEW,
  CandidateStatus.SHORTLISTED,
  CandidateStatus.EVALUATION,
  CandidateStatus.COLLABORATION_PROPOSED,
  CandidateStatus.NOT_SELECTED,
  CandidateStatus.ARCHIVED,
]);

@Injectable()
export class CandidatesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCandidateDto) {
    const reference = await this.createUniqueReference();
    const candidate = await this.prisma.candidate.create({
      data: {
        reference,
        email: dto.email.trim().toLowerCase(),
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        phone: dto.phone?.trim(),
        city: dto.city?.trim(),
        preferredCommunication: dto.preferredCommunication,
        declaredLevel: dto.declaredLevel?.trim(),
        availability: dto.availability?.trim(),
        collaborationType: dto.collaborationType?.trim(),
        summary: dto.summary.trim(),
        aiUseDeclaration: dto.aiUseDeclaration?.trim(),
        applications: {
          create: {
            type: "SPONTANEOUS",
            primaryDomain: dto.primaryDomain.trim(),
            secondaryDomains: dto.secondaryDomains ?? [],
            portfolioUrls: dto.portfolioUrls ?? [],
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
      select: { reference: true, status: true, createdAt: true },
    });

    return candidate;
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
      status: PUBLIC_STATUSES.has(candidate.status)
        ? candidate.status
        : CandidateStatus.RECEIVED,
      receivedAt: candidate.createdAt,
      updatedAt: candidate.updatedAt,
    };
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
