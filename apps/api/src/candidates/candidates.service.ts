import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { CandidateStatus } from "@prisma/client";
import { CreateCandidateDto } from "./dto/create-candidate.dto";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateCandidateDto } from "./dto/update-candidate.dto";
import { EmailSender } from "../access/email.sender";
import { CandidateAccessService } from "../access/candidate-access.service";
import { NotificationOutboxService } from "../notifications/notification-outbox.service";
import {
  normalizeLegacyOrientation,
  normalizeOptionalTaxonomyValue,
  getTaxonomyLabel,
  SPONTANEOUS_EXPERTISE_IDS,
  TARGETED_NEED_IDS,
} from "./candidate-taxonomy";

const REQUIRED_CONSENT_VERSIONS = {
  PROCESSING: "v2",
  CONTACT: "v2",
  ACCURACY: "v1",
  NON_SALARY: "v1",
  COLLABORATION_TERMS: "v1",
  AI_POLICY: "v1",
} as const;

type RequiredConsentKind = keyof typeof REQUIRED_CONSENT_VERSIONS;

function validateRequiredConsents(
  consents: CreateCandidateDto["consents"],
): void {
  const received = new Map<string, string>();
  for (const consent of consents) {
    const kind = consent.kind.trim().toUpperCase();
    const version = consent.version.trim();
    if (received.has(kind)) {
      throw new BadRequestException(
        "Le consentement " + kind + " est fourni plusieurs fois",
      );
    }
    if (!(kind in REQUIRED_CONSENT_VERSIONS)) {
      throw new BadRequestException("Type de consentement inconnu : " + kind);
    }
    received.set(kind, version);
  }

  for (const [kind, expectedVersion] of Object.entries(
    REQUIRED_CONSENT_VERSIONS,
  ) as [RequiredConsentKind, string][]) {
    if (!received.has(kind)) {
      throw new BadRequestException(
        "Le consentement " +
          kind +
          " est requis pour soumettre une candidature",
      );
    }
    if (received.get(kind) !== expectedVersion) {
      throw new BadRequestException(
        "La version du consentement " + kind + " est invalide",
      );
    }
  }
}

function readProfileData(value: unknown): Record<string, unknown> {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object"
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function splitProjectLinks(value?: string): string[] {
  return (value ?? "")
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateProfileContext(dto: CreateCandidateDto): void {
  const profileType = dto.profileType ?? "PERSON";
  if (!["PERSON", "COLLECTIVE", "ORGANIZATION"].includes(profileType)) {
    throw new BadRequestException("Type de profil invalide");
  }
  if (profileType === "PERSON") return;

  const profile = readProfileData(dto.profileData);
  const organization =
    typeof profile.organization === "string" ? profile.organization.trim() : "";
  const representativeRole =
    typeof profile.representativeRole === "string"
      ? profile.representativeRole.trim()
      : "";
  if (!organization) {
    throw new BadRequestException(
      "Le nom de l’organisation ou du collectif est requis",
    );
  }
  if (!representativeRole) {
    throw new BadRequestException("Le rôle du représentant est requis");
  }
}

function resolveApplicationOrientation(dto: CreateCandidateDto): {
  applicationType: string;
  targetNeedId?: string;
  expertiseFamily?: string;
} {
  const applicationType = dto.applicationType ?? "SPONTANEOUS";
  if (applicationType !== "TARGETED" && applicationType !== "SPONTANEOUS") {
    throw new BadRequestException("Le type de démarche est invalide");
  }
  const targetNeedId = normalizeOptionalTaxonomyValue(dto.targetNeedId);
  const expertiseFamily = normalizeOptionalTaxonomyValue(dto.expertiseFamily);

  if (targetNeedId && !TARGETED_NEED_IDS.has(targetNeedId)) {
    throw new BadRequestException("Le besoin ciblé sélectionné est invalide");
  }
  if (expertiseFamily && !SPONTANEOUS_EXPERTISE_IDS.has(expertiseFamily)) {
    throw new BadRequestException(
      "La famille d’expertise sélectionnée est invalide",
    );
  }
  if (
    applicationType === "TARGETED" &&
    expertiseFamily &&
    expertiseFamily !== targetNeedId
  ) {
    throw new BadRequestException(
      "Le besoin ciblé et la famille d’expertise doivent correspondre",
    );
  }
  if (applicationType === "SPONTANEOUS" && targetNeedId) {
    throw new BadRequestException(
      "Une candidature spontanée ne peut pas cibler un besoin publié",
    );
  }
  if (
    applicationType === "SPONTANEOUS" &&
    expertiseFamily === "autre_transversal" &&
    !dto.expertiseDetails?.trim()
  ) {
    throw new BadRequestException(
      "Les précisions sur l’expertise transversale sont requises",
    );
  }

  const legacyPrimaryDomain = normalizeLegacyOrientation(dto.primaryDomain);
  const legacyTargetNeedId =
    applicationType === "TARGETED" &&
    legacyPrimaryDomain &&
    TARGETED_NEED_IDS.has(legacyPrimaryDomain)
      ? legacyPrimaryDomain
      : undefined;
  const legacySpontaneousExpertiseId =
    applicationType === "SPONTANEOUS" &&
    legacyPrimaryDomain &&
    SPONTANEOUS_EXPERTISE_IDS.has(legacyPrimaryDomain)
      ? legacyPrimaryDomain
      : undefined;

  if (
    applicationType === "TARGETED" &&
    !targetNeedId &&
    !legacyTargetNeedId &&
    !legacyPrimaryDomain
  ) {
    throw new BadRequestException("Un besoin ciblé est requis");
  }
  if (
    applicationType === "SPONTANEOUS" &&
    !expertiseFamily &&
    !legacySpontaneousExpertiseId
  ) {
    throw new BadRequestException("Une famille d’expertise est requise");
  }

  return {
    applicationType,
    targetNeedId: targetNeedId ?? legacyTargetNeedId,
    expertiseFamily:
      expertiseFamily ?? legacyTargetNeedId ?? legacySpontaneousExpertiseId,
  };
}

@Injectable()
export class CandidatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email?: EmailSender,
    private readonly access?: CandidateAccessService,
    @Optional() private readonly outbox?: NotificationOutboxService,
  ) {}

  async create(dto: CreateCandidateDto) {
    validateRequiredConsents(dto.consents);
    if (!dto.nonSalaryAcknowledged) {
      throw new BadRequestException(
        "La compréhension du modèle non salarié est requise",
      );
    }
    validateProfileContext(dto);
    if (dto.preferredCommunication === "PHONE" && !dto.phone?.trim()) {
      throw new BadRequestException(
        "Un numéro de téléphone est requis pour ce canal",
      );
    }
    if (
      dto.preferredCommunication === "TELEGRAM" &&
      !dto.telegramHandle?.trim()
    ) {
      throw new BadRequestException(
        "Un identifiant Telegram est requis pour ce canal",
      );
    }
    const orientation = resolveApplicationOrientation(dto);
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
        displayName: dto.displayName?.trim(),
        profileType: dto.profileType ?? "PERSON",
        currentRole: dto.currentRole?.trim(),
        phone: dto.phone?.trim(),
        telegramHandle: dto.telegramHandle?.trim(),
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
            type: orientation.applicationType,
            // Kept as a compatibility alias. New clients use the explicit
            // targetNeedId/expertiseFamily fields below.
            primaryDomain:
              orientation.targetNeedId ??
              orientation.expertiseFamily ??
              dto.primaryDomain?.trim() ??
              "autre_transversal",
            secondaryDomains: dto.secondaryDomains ?? [],
            secondaryNeedIds:
              dto.secondaryNeedIds ?? dto.secondaryDomains ?? [],
            targetNeedId: orientation.targetNeedId,
            expertiseFamily: orientation.expertiseFamily,
            expertiseDetails: dto.expertiseDetails?.trim(),
            presentation: dto.presentation?.trim(),
            expectations: dto.expectations?.trim(),
            workLanguages: dto.workLanguages?.trim(),
            availabilityDetails: dto.availabilityDetails?.trim(),
            portfolioUrls: dto.portfolioUrls ?? [],
            collaborationMode: dto.collaborationMode,
            proposalTitle: dto.proposalTitle?.trim(),
            referralName: dto.referralName?.trim(),
            referralEmail: dto.referralEmail?.trim().toLowerCase(),
            profileData: dto.profileData,
          },
        },
        consents: {
          create: Object.entries(REQUIRED_CONSENT_VERSIONS).map(
            ([kind, version]) => ({
              kind,
              version,
              source: "PUBLIC_APPLICATION",
            }),
          ),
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

    if (this.outbox) {
      const portalOrigin = process.env.WEB_ORIGIN?.split(",")[0]?.trim();
      const portalUrl = portalOrigin
        ? `${portalOrigin.replace(/\/$/, "")}/espace-candidat`
        : undefined;
      await this.outbox.enqueue({
        idempotencyKey: `candidate:${candidate.id}:received`,
        eventType: "APPLICATION_RECEIVED",
        candidateId: candidate.id,
        recipient: normalizedEmail,
        templateKey: "application-received",
        payload: {
          candidateReference: candidate.reference,
          receivedAt: candidate.createdAt.toISOString(),
          portalUrl,
        },
      });

      const recipients =
        this.email?.getInternalNotificationRecipients?.() ?? [];
      const applicationTypeLabel =
        orientation.applicationType === "TARGETED"
          ? "Candidature ciblée"
          : "Candidature spontanée";
      const primaryOrientation =
        orientation.targetNeedId ??
        orientation.expertiseFamily ??
        "autre_transversal";
      const internalBody = [
        "Une nouvelle candidature a été reçue sur le portail MonarQue Group.",
        "",
        `Référence : ${candidate.reference}`,
        `Date de réception : ${candidate.createdAt.toISOString()}`,
        `Candidat : ${dto.firstName.trim()} ${dto.lastName.trim()}`,
        `E-mail : ${normalizedEmail}`,
        `Type de profil : ${dto.profileType ?? "PERSON"}`,
        `Type de démarche : ${applicationTypeLabel}`,
        `Orientation principale : ${getTaxonomyLabel(primaryOrientation) ?? primaryOrientation}`,
        ...((dto.secondaryNeedIds ?? dto.secondaryDomains ?? []).length
          ? [
              `Orientations secondaires : ${(dto.secondaryNeedIds ?? dto.secondaryDomains ?? []).map((value) => getTaxonomyLabel(value) ?? value).join(", ")}`,
            ]
          : []),
        ...(dto.expertiseDetails?.trim()
          ? [`Précisions sur l’expertise : ${dto.expertiseDetails.trim()}`]
          : []),
        ...(dto.city?.trim() ? [`Ville : ${dto.city.trim()}`] : []),
        ...(dto.currentRole?.trim()
          ? [`Rôle actuel : ${dto.currentRole.trim()}`]
          : []),
        ...(dto.declaredLevel?.trim()
          ? [`Niveau déclaré : ${dto.declaredLevel.trim()}`]
          : []),
        ...(dto.availability?.trim()
          ? [`Disponibilité : ${dto.availability.trim()}`]
          : []),
        ...(dto.collaborationMode
          ? [`Mode de collaboration : ${dto.collaborationMode}`]
          : []),
        ...(dto.collaborationType?.trim()
          ? [`Type de collaboration : ${dto.collaborationType.trim()}`]
          : []),
        "",
        "Présentation :",
        dto.summary.trim(),
        "",
        "Les pièces jointes, consentements et notes internes sont consultables depuis l’espace interne.",
      ].join("\n");
      for (const recipient of recipients) {
        await this.outbox.enqueue({
          idempotencyKey: `candidate:${candidate.id}:internal-notification:${recipient}`,
          eventType: "APPLICATION_INTERNAL_NOTIFICATION",
          candidateId: candidate.id,
          recipient,
          templateKey: "application-internal",
          payload: {
            candidateReference: candidate.reference,
            applicantName: `${dto.firstName.trim()} ${dto.lastName.trim()}`,
            body: internalBody,
            portalUrl,
          },
        });
      }
      await this.prisma.auditEvent?.create({
        data: {
          candidateId: candidate.id,
          eventType: "APPLICATION_NOTIFICATIONS_QUEUED",
          metadata: {
            candidateReceipt: true,
            internalRecipients: recipients.length,
          },
        },
      });
    } else if (this.email) {
      const emailSender = this.email;
      try {
        await emailSender.sendApplicationReceived({
          recipient: normalizedEmail,
          candidateReference: candidate.reference,
          receivedAt: candidate.createdAt,
        });
      } catch {
        // L’enregistrement de la candidature reste la source de vérité. Un
        // incident SMTP ne doit pas transformer une candidature enregistrée
        // en faux échec côté navigateur.
        await this.prisma.auditEvent.create({
          data: {
            candidateId: candidate.id,
            eventType: "CANDIDATE_RECEIPT_EMAIL_FAILED",
            metadata: { channel: "EMAIL" },
          },
        });
      }

      if (emailSender.sendApplicationNotification) {
        try {
          const applicationTypeLabel =
            orientation.applicationType === "TARGETED"
              ? "Candidature ciblée"
              : "Candidature spontanée";
          const primaryOrientation =
            orientation.targetNeedId ??
            orientation.expertiseFamily ??
            "autre_transversal";
          const portalOrigin = process.env.WEB_ORIGIN?.split(",")[0]?.trim();
          await emailSender.sendApplicationNotification({
            candidateReference: candidate.reference,
            receivedAt: candidate.createdAt,
            applicantName: [dto.firstName.trim(), dto.lastName.trim()].join(
              " ",
            ),
            applicantEmail: normalizedEmail,
            profileType: dto.profileType ?? "PERSON",
            applicationType: applicationTypeLabel,
            orientation:
              getTaxonomyLabel(primaryOrientation) ?? primaryOrientation,
            expertiseDetails: dto.expertiseDetails?.trim(),
            secondaryOrientations: (
              dto.secondaryNeedIds ??
              dto.secondaryDomains ??
              []
            )
              .map((value) => getTaxonomyLabel(value) ?? value)
              .filter(Boolean),
            city: dto.city?.trim(),
            currentRole: dto.currentRole?.trim(),
            declaredLevel: dto.declaredLevel?.trim(),
            availability: dto.availability?.trim(),
            collaborationMode: dto.collaborationMode,
            collaborationType: dto.collaborationType?.trim(),
            summary: dto.summary.trim(),
            portalUrl: portalOrigin
              ? `${portalOrigin.replace(/\/$/, "")}/interne`
              : undefined,
          });
        } catch {
          await this.prisma.auditEvent.create({
            data: {
              candidateId: candidate.id,
              eventType: "INTERNAL_APPLICATION_NOTIFICATION_FAILED",
              metadata: { channel: "EMAIL" },
            },
          });
        }
      }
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
        consents: {
          select: {
            kind: true,
            version: true,
            acceptedAt: true,
            revokedAt: true,
          },
          orderBy: { acceptedAt: "asc" },
        },
        applications: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            type: true,
            primaryDomain: true,
            secondaryDomains: true,
            secondaryNeedIds: true,
            targetNeedId: true,
            expertiseFamily: true,
            portfolioUrls: true,
            profileData: true,
          },
        },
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
        displayName: true,
        profileType: true,
        currentRole: true,
        email: true,
        phone: true,
        telegramHandle: true,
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
        consents: {
          select: {
            kind: true,
            version: true,
            acceptedAt: true,
            revokedAt: true,
          },
          orderBy: { acceptedAt: "asc" },
        },
        applications: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            type: true,
            primaryDomain: true,
            secondaryDomains: true,
            secondaryNeedIds: true,
            targetNeedId: true,
            expertiseFamily: true,
            expertiseDetails: true,
            presentation: true,
            expectations: true,
            workLanguages: true,
            availabilityDetails: true,
            portfolioUrls: true,
            collaborationMode: true,
            proposalTitle: true,
            profileData: true,
          },
        },
      },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    return candidate;
  }

  async getMineById(candidateId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id: candidateId },
      select: {
        reference: true,
        firstName: true,
        lastName: true,
        displayName: true,
        profileType: true,
        currentRole: true,
        email: true,
        phone: true,
        telegramHandle: true,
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
        applications: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            type: true,
            primaryDomain: true,
            secondaryDomains: true,
            secondaryNeedIds: true,
            targetNeedId: true,
            expertiseFamily: true,
            expertiseDetails: true,
            presentation: true,
            expectations: true,
            workLanguages: true,
            availabilityDetails: true,
            portfolioUrls: true,
            collaborationMode: true,
            proposalTitle: true,
            profileData: true,
          },
        },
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
      select: {
        id: true,
        applications: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true, profileData: true, portfolioUrls: true },
        },
      },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    const {
      organization,
      websiteOrLinkedIn,
      projectLinks,
      ...candidateFields
    } = dto;
    const data = Object.fromEntries(
      Object.entries(candidateFields).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value,
      ]),
    );
    const update = this.prisma.candidate.update({
      where: { id: candidate.id },
      data,
      select: { reference: true, updatedAt: true },
    });
    const audit = this.prisma.auditEvent.create({
      data: {
        candidateId: candidate.id,
        eventType: "CANDIDATE_PROFILE_UPDATED",
        metadata: { fields: Object.keys(data) },
      },
    });
    const application = candidate.applications[0];
    if (application) {
      const profile = readProfileData(application.profileData);
      if (organization !== undefined)
        profile.organization = organization.trim();
      if (websiteOrLinkedIn !== undefined) {
        profile.websiteOrLinkedIn = websiteOrLinkedIn.trim();
      }
      const nextLinks =
        projectLinks !== undefined
          ? splitProjectLinks(projectLinks)
          : application.portfolioUrls;
      const applicationUpdate = this.prisma.application.update({
        where: { id: application.id },
        data: {
          profileData: JSON.stringify(profile),
          portfolioUrls: nextLinks,
        },
      });
      const [result] = await this.prisma.$transaction([
        update,
        audit,
        applicationUpdate,
      ]);
      return result;
    }
    const [result] = await this.prisma.$transaction([update, audit]);
    return result;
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

  async revokeConsent(candidateId: string, reference: string, kind: string) {
    const normalizedKind = kind.trim().toUpperCase();
    if (normalizedKind !== "CONTACT") {
      throw new BadRequestException(
        "Seul le consentement au recontact peut être retiré séparément",
      );
    }

    const candidate = await this.prisma.candidate.findFirst({
      where: { id: candidateId, reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");

    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.consent.updateMany({
        where: {
          candidateId: candidate.id,
          kind: normalizedKind,
          revokedAt: null,
        },
        data: { revokedAt: now },
      }),
      this.prisma.auditEvent.create({
        data: {
          candidateId: candidate.id,
          eventType: "CANDIDATE_CONTACT_CONSENT_REVOKED",
          metadata: { kind: normalizedKind },
        },
      }),
    ]);
    return { revoked: true, kind: normalizedKind, revokedAt: now };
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
