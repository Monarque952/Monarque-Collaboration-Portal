import { ApiError } from "@/src/lib/api/http";
import { collaborationApi } from "@/src/lib/api/client";
import type {
  CandidateApiError,
  CandidateAttachment,
  CandidateCodeRequestPayload,
  CandidateCodeRequestResult,
  CandidateConsent,
  CandidateDossier,
  CandidateEditableProfile,
  CandidateEvaluation,
  CandidateInformationRequest,
} from "@/types/candidate";
import type {
  ApplicantProfileType,
  CandidateFile,
  CandidateProfile,
  CandidateStatus,
  InformationRequest,
} from "@/src/lib/api/contracts";
import type {
  ApplicationStatus,
  CollaborationMode,
  ContributionDomainId,
  DocumentCategory,
  ProfileType,
  TrackingTimelineStep,
} from "@/types/portal";
import { maskEmailAddress } from "@/lib/private-utils";
import { STATUS_META } from "@/data/portal-content";

/** The private candidate space is always backed by the real API. */
export const IS_CANDIDATE_MOCK_MODE = false;

let activeReference: string | null = null;

const STATUS_MAP: Record<CandidateStatus, ApplicationStatus> = {
  RECEIVED: "candidature_recue",
  IN_REVIEW: "en_analyse",
  INFORMATION_REQUESTED: "informations_complementaires_demandees",
  SHORTLISTED: "preselectionnee",
  EVALUATION_PENDING: "evaluation_a_realiser",
  EVALUATION: "evaluation_en_cours",
  EVALUATION_IN_PROGRESS: "evaluation_en_cours",
  DISCUSSION_REQUESTED: "echange_demande",
  COLLABORATION_PROPOSED: "retenue_pour_discussion",
  NOT_SELECTED: "non_retenue",
  TO_RECONTACT: "a_recontacter",
  WITHDRAWN: "retiree",
  ARCHIVED: "archivee",
};

const DOCUMENT_CATEGORY_MAP: Record<string, DocumentCategory> = {
  PHOTO: "photo",
  CV: "cv",
  PORTFOLIO: "portfolio",
  PROJECT: "project",
  CERTIFICATE: "certificats",
  REFERENCE: "references",
  COMMERCIAL_EXPERIENCE: "experience_commerciale",
  SUPPORT_DEPLOYMENT: "support_deploiement",
  OTHER: "autre",
};

function getStoredReference(): string | null {
  return activeReference;
}

function setStoredReference(reference: string): void {
  activeReference = reference;
}

function mapProfileType(value?: ApplicantProfileType | string): ProfileType {
  const normalized = value?.toUpperCase();
  if (normalized === "COLLECTIVE" || normalized === "COLLECTIF")
    return "collectif";
  if (normalized === "ORGANIZATION" || normalized === "ORGANISATION")
    return "organisation";
  return "personne";
}

function mapCollaborationMode(value?: string | null): CollaborationMode | null {
  const normalized = value?.toUpperCase();
  if (normalized === "KOLWEZI") return "kolwezi";
  if (normalized === "LUBUMBASHI") return "lubumbashi";
  if (normalized === "HYBRID" || normalized === "HYBRIDE") return "hybride";
  if (normalized === "REMOTE" || normalized === "A_DISTANCE")
    return "a_distance";
  return null;
}

function clearStoredReference(): void {
  activeReference = null;
}

async function ensureActiveReference(): Promise<string> {
  const current = getStoredReference();
  if (current) return current;
  try {
    const profile = await collaborationApi.getMyProfileFromSession();
    setStoredReference(profile.reference);
    return profile.reference;
  } catch (error) {
    throw toCandidateError(error);
  }
}

function toCandidateError(
  error: unknown,
  fallback = "Une erreur est survenue.",
): CandidateApiError {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return {
        code: "SESSION_EXPIRED",
        message:
          "Votre session a expiré. Demandez un nouveau code pour continuer.",
      };
    if (error.status === 404)
      return {
        code: "NOT_FOUND",
        message: "Le dossier demandé est introuvable.",
      };
    if (error.status === 400 || error.status === 422)
      return { code: "VALIDATION_ERROR", message: error.message };
    return { code: "API_ERROR", message: error.message };
  }
  if (error instanceof TypeError)
    return {
      code: "NETWORK_ERROR",
      message:
        "Le service est momentanément inaccessible. Vérifiez votre connexion puis réessayez.",
    };
  return {
    code: "API_ERROR",
    message: error instanceof Error ? error.message : fallback,
  };
}

function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string | Date): string {
  const date = new Date(value);
  return `${formatDate(date)} · ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}

function toTimeline(
  status: ApplicationStatus,
  receivedAt: string,
): TrackingTimelineStep[] {
  const order: ApplicationStatus[] = [
    "candidature_recue",
    "en_analyse",
    "preselectionnee",
    "evaluation_a_realiser",
    "evaluation_en_cours",
    "echange_demande",
    "retenue_pour_discussion",
  ];
  const terminal = [
    "non_retenue",
    "retiree",
    "archivee",
    "a_recontacter",
  ].includes(status);
  const currentIndex = order.indexOf(status);
  return order.map((stepStatus, index) => {
    const state = terminal
      ? index === 0
        ? "completed"
        : "upcoming"
      : index < currentIndex
        ? "completed"
        : index === currentIndex
          ? "current"
          : "upcoming";
    return {
      id: stepStatus,
      status: stepStatus,
      title: STATUS_META[stepStatus].label,
      description: STATUS_META[stepStatus].description,
      dateLabel: index === 0 ? formatDate(receivedAt) : null,
      state,
    };
  });
}

function mapAttachment(
  file: CandidateFile,
  reference: string,
): CandidateAttachment {
  return {
    id: file.id,
    category: DOCUMENT_CATEGORY_MAP[file.category] ?? "autre",
    fileName: file.fileName,
    mimeType: file.mimeType,
    sizeBytes: Number(file.sizeBytes),
    uploadedAt: formatDate(file.createdAt),
    statusLabel: "Ajouté",
    downloadUrl: `/api/candidates/${encodeURIComponent(reference)}/files/${encodeURIComponent(file.id)}/download`,
  };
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

function profileString(profile: Record<string, unknown>, key: string): string {
  return typeof profile[key] === "string" ? String(profile[key]) : "";
}

function mapEvaluation(
  invitation: Awaited<
    ReturnType<typeof collaborationApi.listAssessments>
  >[number],
): CandidateEvaluation {
  const status = invitation.status.toUpperCase();
  const evaluationStatus: CandidateEvaluation["status"] =
    status === "SUBMITTED"
      ? "soumise"
      : status === "REVIEWED" || status === "COMPLETED"
        ? "examinee"
        : status === "STARTED"
          ? "en_cours"
          : "a_realiser";
  const mode = invitation.template.exercises[0]?.mode;
  return {
    id: invitation.id,
    title: invitation.template.name,
    domainId: "developpement_logiciel",
    instructions: invitation.template.instructions,
    formatLabel: mode ? `Format : ${mode}` : "Consignes à consulter",
    dueLabel: invitation.expiresAt
      ? `Échéance : ${formatDate(invitation.expiresAt)}`
      : null,
    status: evaluationStatus,
  };
}

function mapInformationRequest(
  request: InformationRequest,
): CandidateInformationRequest {
  return {
    id: request.id,
    title: request.title,
    explanation: request.explanation,
    candidateMessage: request.candidateMessage,
    status: request.status,
    dueAt: request.dueAt,
    version: request.version,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
    items: request.items,
    response: request.response,
  };
}

async function fetchProfile(reference: string): Promise<CandidateProfile> {
  try {
    return await collaborationApi.getMyProfile(reference);
  } catch (error) {
    throw toCandidateError(error);
  }
}

async function buildDossier(
  reference: string,
  profile: CandidateProfile,
): Promise<CandidateDossier> {
  const [messagesResult, filesResult, assessmentsResult, requestsResult] =
    await Promise.allSettled([
      collaborationApi.listMessages(reference),
      collaborationApi.listFiles(reference),
      collaborationApi.listAssessments(reference),
      collaborationApi.listInformationRequests(reference),
    ]);
  const messages =
    messagesResult.status === "fulfilled" ? messagesResult.value : [];
  const files = filesResult.status === "fulfilled" ? filesResult.value : [];
  const assessments =
    assessmentsResult.status === "fulfilled" ? assessmentsResult.value : [];
  const informationRequests =
    requestsResult.status === "fulfilled"
      ? requestsResult.value.map(mapInformationRequest)
      : [];
  const status = STATUS_MAP[profile.status] ?? "candidature_recue";
  const meta = STATUS_META[status];
  const fullName =
    profile.displayName?.trim() ||
    `${profile.firstName} ${profile.lastName}`.trim();
  const application = profile.applications?.[0];
  const profileData = readProfileData(application?.profileData);
  const collaborationMode =
    mapCollaborationMode(application?.collaborationMode) ??
    mapCollaborationMode(profileString(profileData, "collaborationMode")) ??
    "a_distance";
  const projectLinks = application?.portfolioUrls?.join("\n") ?? "";

  return {
    reference: profile.reference,
    status,
    statusHeadline: meta.label,
    statusMessage: meta.description,
    profileType: mapProfileType(profile.profileType),
    fullName,
    email: profile.email,
    applicationKind: application?.type === "TARGETED" ? "ciblee" : "spontanee",
    primaryDomain: application?.primaryDomain as
      ContributionDomainId | undefined,
    expertiseFamily:
      application?.expertiseFamily ||
      profileString(profileData, "expertiseFamily") ||
      application?.primaryDomain,
    expertiseDetails:
      application?.expertiseDetails ||
      profileString(profileData, "expertiseDetails") ||
      undefined,
    secondaryDomain: (application?.secondaryNeedIds?.[0] ??
      application?.secondaryDomains?.[0]) as ContributionDomainId | undefined,
    proposalTitle:
      application?.proposalTitle ||
      profileString(profileData, "proposalTitle") ||
      "Candidature de collaboration",
    submittedAt: formatDate(profile.createdAt),
    lastUpdatedAt: formatDateTime(profile.updatedAt),
    editableProfile: {
      phone: profile.phone ?? "",
      organization: profileString(profileData, "organization"),
      websiteOrLinkedIn: profileString(profileData, "websiteOrLinkedIn"),
      collaborationMode,
      availabilityWindow: profile.availability ?? "",
      expectations:
        application?.expectations ||
        profileString(profileData, "expectations") ||
        profile.summary ||
        "",
      projectLinks,
    },
    nextSteps: [
      {
        id: "status",
        label: meta.label,
        detail: meta.description,
        isPrimary: true,
      },
      {
        id: "messages",
        label: "Surveiller les messages officiels",
        detail:
          "Les demandes de précision et les prochaines étapes seront publiées dans cet espace.",
      },
    ],
    timeline: toTimeline(status, profile.createdAt),
    officialMessages: messages.map((message) => ({
      id: message.id,
      subject: message.subject,
      body: message.body,
      sentAt: formatDateTime(message.createdAt),
      senderLabel: "MonarQue Group",
      read: true,
      requiresAction: false,
    })),
    attachments: files.map((file) => mapAttachment(file, profile.reference)),
    evaluations: assessments.map(mapEvaluation),
    informationRequests,
    consents: (profile.consents ?? []).map((consent): CandidateConsent => ({
      kind: consent.kind,
      version: consent.version,
      acceptedAt: consent.acceptedAt,
      revokedAt: consent.revokedAt,
    })),
    pendingPrivacyRequest: null,
  };
}

export async function requestCandidateAccessCode(
  payload: CandidateCodeRequestPayload,
): Promise<CandidateCodeRequestResult> {
  try {
    const reference = payload.reference.trim().toUpperCase();
    await collaborationApi.requestAccessCode(
      reference,
      payload.email.trim().toLowerCase(),
    );
    return {
      reference,
      maskedEmail: maskEmailAddress(payload.email),
      expiresInMinutes: 15,
    };
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function verifyCandidateAccessCode(payload: {
  reference: string;
  email: string;
  code: string;
}): Promise<CandidateDossier> {
  const reference = payload.reference.trim().toUpperCase();
  try {
    await collaborationApi.verifyAccessCode(
      reference,
      payload.email.trim().toLowerCase(),
      payload.code.trim(),
    );
    setStoredReference(reference);
    const dossier = await fetchCandidateDossier(reference);
    if (!dossier) throw new Error("Dossier introuvable après vérification");
    return dossier;
  } catch (error) {
    throw toCandidateError(error, "Le code est invalide ou expiré.");
  }
}

export async function fetchCandidateDossier(
  reference = getStoredReference(),
): Promise<CandidateDossier | null> {
  try {
    const profile = reference
      ? await fetchProfile(reference)
      : await collaborationApi.getMyProfileFromSession();
    setStoredReference(profile.reference);
    return await buildDossier(profile.reference, profile);
  } catch (error) {
    if (!reference && error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw toCandidateError(error);
  }
}

export async function updateCandidateProfile(
  profile: CandidateEditableProfile,
): Promise<CandidateDossier> {
  const reference = await ensureActiveReference();
  try {
    await collaborationApi.updateMyProfile(reference, {
      phone: profile.phone,
      availability: profile.availabilityWindow,
      collaborationType: profile.collaborationMode,
      summary: profile.expectations,
      organization: profile.organization,
      websiteOrLinkedIn: profile.websiteOrLinkedIn,
      projectLinks: profile.projectLinks,
    });
    const next = await fetchCandidateDossier(reference);
    if (!next) throw new Error("Dossier introuvable après mise à jour");
    return next;
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function markCandidateMessageRead(): Promise<CandidateDossier> {
  const next = await fetchCandidateDossier();
  if (!next)
    throw {
      code: "SESSION_EXPIRED",
      message: "Votre session a expiré.",
    } satisfies CandidateApiError;
  return next;
}

export async function submitCandidateEvaluation(
  evaluationId: string,
  payload: { link: string; note: string },
): Promise<CandidateDossier> {
  const reference = await ensureActiveReference();
  try {
    const content = [payload.link.trim(), payload.note.trim()]
      .filter(Boolean)
      .join("\n\n");
    await collaborationApi.submitAssessment(reference, evaluationId, {
      content,
      aiDeclaration: { declared: true },
    });
    const next = await fetchCandidateDossier(reference);
    if (!next) throw new Error("Dossier introuvable après transmission");
    return next;
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function saveCandidateInformationDraft(
  requestId: string,
  payload: {
    answers: Record<string, unknown>;
    fileIds?: Record<string, string[]>;
  },
): Promise<CandidateDossier> {
  const reference = await ensureActiveReference();
  try {
    await collaborationApi.saveInformationResponse(
      reference,
      requestId,
      payload,
    );
    const next = await fetchCandidateDossier(reference);
    if (!next) throw new Error("Dossier introuvable après enregistrement");
    return next;
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function submitCandidateInformationResponse(
  requestId: string,
  payload: {
    answers: Record<string, unknown>;
    fileIds?: Record<string, string[]>;
  },
): Promise<CandidateDossier> {
  const reference = await ensureActiveReference();
  try {
    await collaborationApi.submitInformationResponse(
      reference,
      requestId,
      payload,
    );
    const next = await fetchCandidateDossier(reference);
    if (!next) throw new Error("Dossier introuvable après transmission");
    return next;
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function uploadCandidateInformationFile(
  requestId: string,
  itemKey: string,
  file: File,
  category: CandidateFile["category"],
): Promise<CandidateDossier> {
  const reference = await ensureActiveReference();
  try {
    await collaborationApi.uploadFile(reference, file, category, {
      informationRequestId: requestId,
      informationItemKey: itemKey,
    });
    const next = await fetchCandidateDossier(reference);
    if (!next) throw new Error("Dossier introuvable après ajout du fichier");
    return next;
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function submitCandidatePrivacyRequest(
  _type: "retrait" | "suppression",
  _reason: string,
): Promise<CandidateDossier> {
  const reference = await ensureActiveReference();
  try {
    await collaborationApi.requestDeletion(reference);
    const next = await fetchCandidateDossier(reference);
    if (!next) throw new Error("Dossier introuvable après la demande");
    return next;
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function revokeCandidateContactConsent(): Promise<CandidateDossier> {
  const reference = await ensureActiveReference();
  try {
    await collaborationApi.revokeConsent(reference, "CONTACT");
    const next = await fetchCandidateDossier(reference);
    if (!next) throw new Error("Dossier introuvable après le retrait");
    return next;
  } catch (error) {
    throw toCandidateError(error);
  }
}

export async function logoutCandidate(): Promise<void> {
  try {
    await collaborationApi.revokeAccess();
  } finally {
    clearStoredReference();
  }
}

export function resetCandidateDemoState(): void {
  clearStoredReference();
}
