import {
  APPLICATION_KINDS,
  COLLABORATION_MODES,
  CONTRIBUTION_DOMAINS,
  DOCUMENT_SLOTS,
  SPONTANEOUS_EXPERTISES,
} from "@/data/portal-content";
import { collaborationApi } from "@/src/lib/api/client";
import type {
  ApplicantProfileType,
  CollaborationModeApi,
  CandidateCreated,
} from "@/src/lib/api/contracts";
import type {
  ApplicationDraft,
  ApplicationKind,
  ApplicationStatus,
  ApiError,
  CollaborationMode,
  ContributionDomainId,
  DocumentCategory,
  SubmissionResult,
  TrackingRecord,
  UploadedDocument,
} from "@/types/portal";

/**
 * Frontend adapter for the official MonarQue REST client.
 *
 * The visual application uses its own draft model, but all network calls go
 * through `src/lib/api/client.ts`. The backend contracts and routes remain the
 * source of truth; this file only maps the UI model to those contracts.
 */

const CATEGORY_TO_API: Record<
  DocumentCategory,
  Parameters<typeof collaborationApi.uploadFile>[2]
> = {
  photo: "PHOTO",
  cv: "CV",
  portfolio: "PORTFOLIO",
  project: "PROJECT",
  certificats: "CERTIFICATE",
  references: "REFERENCE",
  experience_commerciale: "COMMERCIAL_EXPERIENCE",
  support_deploiement: "SUPPORT_DEPLOYMENT",
  autre: "OTHER",
};

const STATUS_TO_UI: Record<string, ApplicationStatus> = {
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

const stagedFiles = new Map<
  string,
  { file: File; category: DocumentCategory }
>();
const uploadedStagedFiles = new Map<string, Set<string>>();
const createdCandidates = new Map<string, CandidateCreated>();

export class SubmissionUploadError extends Error {
  constructor(
    message: string,
    readonly reference: string,
    readonly uploadedDocumentIds: string[],
  ) {
    super(message);
    this.name = "SubmissionUploadError";
  }
}

export const IS_MOCK_MODE = false;

export function createEmptyDraft(): ApplicationDraft {
  return {
    draftId: null,
    lastSavedAt: null,
    currentStep: 1,
    identity: {
      profileType: "personne",
      fullName: "",
      email: "",
      phone: "",
      telegramHandle: "",
      ageDeclared: "",
      residenceCity: "",
      currentRole: "",
      preferredCommunication: "EMAIL",
      organization: "",
      representativeRole: "",
      websiteOrLinkedIn: "",
    },
    collaboration: {
      applicationKind: "ciblee",
      targetNeedId: "",
      secondaryNeedId: "",
      spontaneousExpertise: "",
      expertiseDetails: "",
      collaborationMode: "",
      declaredLevel: "",
      availabilityWindow: "",
      availabilityDetails: "",
      contributionType: "",
      workLanguages: "Français",
    },
    proposal: {
      title: "",
      presentation: "",
      expectations: "",
      aiUseDeclaration: "",
      projectLinks: "",
      consentAccuracy: false,
      consentProcessing: false,
      consentContact: false,
      consentCollaboration: false,
      consentAiPolicy: false,
      acknowledgeNonSalary: false,
    },
    documents: [],
  };
}

export async function loadDraft(): Promise<ApplicationDraft | null> {
  const response = await collaborationApi.getDraft();
  if (!response?.data || typeof response.data !== "object") return null;

  const saved = response.data as Partial<ApplicationDraft>;
  const emptyDraft = createEmptyDraft();
  const savedProposal = (saved.proposal ?? {}) as Partial<
    ApplicationDraft["proposal"]
  > & {
    consentPrivacy?: boolean;
  };
  const savedCollaboration = (saved.collaboration ?? {}) as Partial<
    ApplicationDraft["collaboration"]
  > & {
    primaryDomain?: string;
    secondaryDomain?: string;
  };
  const legacyOrientation = savedCollaboration.primaryDomain;
  const isKnownSpontaneousOrientation = SPONTANEOUS_EXPERTISES.some(
    (item) => item.id === legacyOrientation,
  );
  return {
    ...emptyDraft,
    ...saved,
    identity: { ...emptyDraft.identity, ...saved.identity },
    collaboration: {
      ...emptyDraft.collaboration,
      ...savedCollaboration,
      targetNeedId:
        savedCollaboration.targetNeedId ??
        (savedCollaboration.primaryDomain as
          ContributionDomainId | undefined) ??
        "",
      spontaneousExpertise:
        savedCollaboration.spontaneousExpertise ??
        (savedCollaboration.applicationKind === "spontanee" &&
        isKnownSpontaneousOrientation
          ? (legacyOrientation as ApplicationDraft["collaboration"]["spontaneousExpertise"])
          : ""),
      secondaryNeedId:
        savedCollaboration.secondaryNeedId ??
        (savedCollaboration.secondaryDomain as
          ContributionDomainId | undefined) ??
        "",
    },
    proposal: {
      ...emptyDraft.proposal,
      ...savedProposal,
      // Keep drafts created before the consent split readable. They are not
      // treated as accepted until every current acknowledgement is checked.
      consentProcessing:
        savedProposal.consentProcessing ??
        savedProposal.consentPrivacy ??
        false,
      acknowledgeNonSalary: savedProposal.acknowledgeNonSalary ?? false,
    },
    // Les fichiers restent uniquement en mémoire dans le navigateur. Ils ne
    // doivent jamais être considérés comme restaurables depuis un brouillon.
    documents: [],
    draftId: "server-cookie",
    lastSavedAt: response.expiresAt ? formatSavedTime() : null,
  };
}

export async function saveDraft(
  draft: ApplicationDraft,
): Promise<ApplicationDraft> {
  const { documents: _documents, ...draftWithoutFiles } = draft;
  await collaborationApi.saveDraft(
    draftWithoutFiles as unknown as Record<string, unknown>,
    true,
  );
  return {
    ...draft,
    draftId: draft.draftId ?? "server-cookie",
    lastSavedAt: formatSavedTime(),
  };
}

export async function discardDraft(): Promise<void> {
  await collaborationApi.deleteDraft();
  stagedFiles.clear();
}

export function validateFileForSlot(
  file: File,
  category: DocumentCategory,
): ApiError | null {
  const slot = DOCUMENT_SLOTS.find((item) => item.category === category);
  if (!slot)
    return createError("VALIDATION_ERROR", "Catégorie de pièce non reconnue.");

  const hasAllowedExtension = slot.acceptedExtensions.some((extension) =>
    file.name.toLowerCase().endsWith(extension),
  );
  // The browser-reported MIME is advisory and varies across operating
  // systems, browsers and files selected from cloud-synced folders. The API
  // performs the authoritative content validation before storage, so the
  // extension is the only client-side format gate here. This prevents valid
  // PDF/DOC/DOCX files from disappearing because the browser reported an
  // empty, generic or non-standard MIME type.
  if (!hasAllowedExtension) {
    return createError(
      "UNSUPPORTED_FORMAT",
      `Format non accepté pour « ${slot.title} ». Formats autorisés : ${slot.acceptedExtensions.join(", ").toUpperCase()}.`,
    );
  }
  if (file.size === 0)
    return createError(
      "VALIDATION_ERROR",
      "Le fichier sélectionné semble vide.",
    );
  if (file.size > slot.maxSizeMb * 1024 * 1024) {
    return createError(
      "FILE_TOO_LARGE",
      `Le fichier dépasse la taille maximale autorisée (${slot.maxSizeMb} Mo).`,
    );
  }
  return null;
}

/** Stage a browser file. It is uploaded to the backend only after a candidate reference exists. */
export async function uploadDocument(
  file: File,
  category: DocumentCategory,
  onProgress: (percent: number) => void,
): Promise<UploadedDocument> {
  const validationError = validateFileForSlot(file, category);
  if (validationError) throw validationError;

  const id = `staged-${crypto.randomUUID()}`;
  stagedFiles.set(id, { file, category });
  onProgress(100);
  return {
    id,
    category,
    fileName: file.name,
    mimeType: file.type || "application/octet-stream",
    sizeBytes: file.size,
    uploadedAt: formatSavedTime(),
    status: "ready",
    progress: 100,
  };
}

export async function removeDocument(documentId: string): Promise<void> {
  stagedFiles.delete(documentId);
}

export async function submitApplication(
  draft: ApplicationDraft,
): Promise<SubmissionResult> {
  const { firstName, lastName } = splitName(draft.identity.fullName);
  const isTargeted = draft.collaboration.applicationKind === "ciblee";
  const orientation = isTargeted
    ? draft.collaboration.targetNeedId
    : draft.collaboration.spontaneousExpertise;
  const secondaryNeedIds = draft.collaboration.secondaryNeedId
    ? [draft.collaboration.secondaryNeedId]
    : undefined;

  const readyDocuments = draft.documents.filter(
    (item) => item.status === "ready",
  );
  const missingStagedFiles = readyDocuments.filter(
    (document) => !stagedFiles.has(document.id),
  );
  if (missingStagedFiles.length > 0) {
    throw createError(
      "VALIDATION_ERROR",
      "Une ou plusieurs pièces doivent être sélectionnées à nouveau avant l’envoi.",
    );
  }

  const candidate = await collaborationApi.createCandidate({
    firstName,
    lastName,
    displayName: draft.identity.fullName.trim(),
    email: draft.identity.email.trim(),
    phone: draft.identity.phone.trim() || undefined,
    telegramHandle:
      draft.identity.preferredCommunication === "TELEGRAM"
        ? draft.identity.telegramHandle.trim() || undefined
        : undefined,
    currentRole: draft.identity.currentRole.trim() || undefined,
    ageDeclared: draft.identity.ageDeclared
      ? Number(draft.identity.ageDeclared)
      : undefined,
    city: draft.identity.residenceCity.trim() || undefined,
    preferredCommunication: draft.identity.preferredCommunication || "EMAIL",
    profileType: mapProfileType(draft.identity.profileType),
    applicationType: mapApplicationKind(draft.collaboration.applicationKind),
    targetNeedId: isTargeted ? draft.collaboration.targetNeedId : undefined,
    expertiseFamily: orientation || undefined,
    expertiseDetails:
      !isTargeted && draft.collaboration.expertiseDetails.trim()
        ? draft.collaboration.expertiseDetails.trim()
        : undefined,
    collaborationMode: mapCollaborationMode(
      draft.collaboration.collaborationMode,
    ),
    proposalTitle: draft.proposal.title.trim(),
    secondaryNeedIds: isTargeted ? secondaryNeedIds : undefined,
    availability: draft.collaboration.availabilityWindow,
    availabilityDetails:
      draft.collaboration.availabilityDetails.trim() || undefined,
    declaredLevel: draft.collaboration.declaredLevel || undefined,
    collaborationType: draft.collaboration.contributionType || undefined,
    summary: buildSummary(draft),
    presentation: draft.proposal.presentation.trim(),
    expectations: draft.proposal.expectations.trim(),
    workLanguages: draft.collaboration.workLanguages.trim() || undefined,
    aiUseDeclaration: draft.proposal.aiUseDeclaration.trim(),
    profileData: JSON.stringify({
      profileType: draft.identity.profileType,
      applicationType: draft.collaboration.applicationKind,
      targetNeedId: isTargeted ? draft.collaboration.targetNeedId : "",
      expertiseFamily: orientation,
      expertiseDetails: !isTargeted ? draft.collaboration.expertiseDetails : "",
      organization: draft.identity.organization,
      representativeRole: draft.identity.representativeRole,
      websiteOrLinkedIn: draft.identity.websiteOrLinkedIn,
      collaborationMode: draft.collaboration.collaborationMode,
      workLanguages: draft.collaboration.workLanguages,
      expectations: draft.proposal.expectations,
      availabilityDetails: draft.collaboration.availabilityDetails,
      proposalTitle: draft.proposal.title,
    }),
    portfolioUrls: splitLinks(draft.proposal.projectLinks),
    nonSalaryAcknowledged: draft.proposal.acknowledgeNonSalary,
    consents: [
      { kind: "PROCESSING", version: "v2" },
      { kind: "CONTACT", version: "v2" },
      { kind: "ACCURACY", version: "v1" },
      { kind: "NON_SALARY", version: "v1" },
      { kind: "COLLABORATION_TERMS", version: "v1" },
      { kind: "AI_POLICY", version: "v1" },
    ],
  });

  createdCandidates.set(candidate.reference, candidate);
  uploadedStagedFiles.set(candidate.reference, new Set());
  return uploadRemainingDocuments(draft, candidate);
}

export async function retryApplicationUploads(
  reference: string,
  draft: ApplicationDraft,
): Promise<SubmissionResult> {
  const candidate = createdCandidates.get(reference);
  if (!candidate) {
    throw createError(
      "VALIDATION_ERROR",
      "La session de reprise n’est plus disponible. Sélectionnez à nouveau vos pièces puis recommencez la candidature.",
    );
  }
  return uploadRemainingDocuments(draft, candidate);
}

async function uploadRemainingDocuments(
  draft: ApplicationDraft,
  candidate: CandidateCreated,
): Promise<SubmissionResult> {
  const readyDocuments = draft.documents.filter(
    (item) => item.status === "ready",
  );
  const uploadedIds = uploadedStagedFiles.get(candidate.reference) ?? new Set();
  uploadedStagedFiles.set(candidate.reference, uploadedIds);
  let uploadedDocumentCount = uploadedIds.size;
  for (const document of readyDocuments) {
    if (uploadedIds.has(document.id)) continue;
    const staged = stagedFiles.get(document.id);
    if (!staged) continue;
    try {
      await collaborationApi.uploadFile(
        candidate.reference,
        staged.file,
        CATEGORY_TO_API[staged.category],
      );
      uploadedIds.add(document.id);
      uploadedDocumentCount += 1;
    } catch (error) {
      const status =
        typeof error === "object" && error !== null && "status" in error
          ? Number(error.status)
          : undefined;
      const message =
        status === 400 || status === 413
          ? getErrorMessage(error)
          : "Le service de stockage n’a pas accepté cette pièce jointe. Vérifiez son format et sa taille, puis réessayez.";
      throw new SubmissionUploadError(
        `Votre candidature a bien été créée (${candidate.reference}), mais une pièce jointe n’a pas pu être transmise : ${message} Vous pouvez réessayer sans recommencer le formulaire.`,
        candidate.reference,
        [...uploadedIds],
      );
    }
  }

  await collaborationApi.deleteDraft().catch(() => undefined);
  stagedFiles.clear();
  uploadedStagedFiles.delete(candidate.reference);
  createdCandidates.delete(candidate.reference);

  const kindLabel =
    APPLICATION_KINDS.find(
      (item) => item.id === draft.collaboration.applicationKind,
    )?.label ?? "Candidature";
  const domainLabel =
    CONTRIBUTION_DOMAINS.find(
      (item) => item.id === draft.collaboration.targetNeedId,
    )?.title ??
    SPONTANEOUS_EXPERTISES.find(
      (item) => item.id === draft.collaboration.spontaneousExpertise,
    )?.label ??
    "Non précisé";
  const secondaryLabel = draft.collaboration.secondaryNeedId
    ? CONTRIBUTION_DOMAINS.find(
        (item) => item.id === draft.collaboration.secondaryNeedId,
      )?.title
    : undefined;
  const modeLabel =
    COLLABORATION_MODES.find(
      (item) => item.id === draft.collaboration.collaborationMode,
    )?.label ?? "À préciser";

  return {
    reference: candidate.reference,
    submittedAt: candidate.createdAt,
    email: draft.identity.email,
    applicationKindLabel: kindLabel,
    primaryDomainLabel: domainLabel,
    secondaryDomainLabel: secondaryLabel,
    collaborationModeLabel: modeLabel,
    proposalTitle: draft.proposal.title,
    documentCount: uploadedDocumentCount,
  };
}

export async function getApplicationStatus(
  rawReference: string,
): Promise<TrackingRecord> {
  const normalized = rawReference.trim().toUpperCase();
  if (!normalized)
    throw createError(
      "VALIDATION_ERROR",
      "Veuillez saisir une référence de dossier.",
    );

  const response = await collaborationApi.getCandidateStatus(normalized);
  const status = STATUS_TO_UI[response.status] ?? "candidature_recue";
  const label = statusLabel(status);
  const receivedAt = formatDate(response.receivedAt);
  const updatedAt = formatDate(response.updatedAt);

  return {
    reference: response.reference,
    status,
    applicationKindLabel: "Candidature",
    primaryDomainLabel: "Non communiqué dans le suivi public",
    collaborationModeLabel: "Selon le dossier",
    submittedAt: receivedAt,
    lastUpdatedAt: updatedAt,
    documentCount: 0,
    summaryMessage: `Statut actuel : ${label}. Le suivi public ne révèle ni identité, ni adresse e-mail, ni contenu de fichiers.`,
    timeline: [
      {
        id: "current-status",
        status,
        title: label,
        description: "État retourné par le service officiel de suivi.",
        dateLabel: updatedAt,
        state: "current",
      },
    ],
  };
}

function mapApplicationKind(kind: ApplicationKind) {
  return kind === "ciblee" ? ("TARGETED" as const) : ("SPONTANEOUS" as const);
}

function mapProfileType(
  profileType: ApplicationDraft["identity"]["profileType"],
): ApplicantProfileType {
  if (profileType === "collectif") return "COLLECTIVE";
  if (profileType === "organisation") return "ORGANIZATION";
  return "PERSON";
}

function mapCollaborationMode(
  mode: CollaborationMode | "",
): CollaborationModeApi | undefined {
  if (mode === "kolwezi") return "KOLWEZI";
  if (mode === "lubumbashi") return "LUBUMBASHI";
  if (mode === "hybride") return "HYBRID";
  if (mode === "a_distance") return "REMOTE";
  return undefined;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2)
    return { firstName: parts[0] ?? "Candidat", lastName: "Contact" };
  return { firstName: parts[0]!, lastName: parts.slice(1).join(" ") };
}

function buildSummary(draft: ApplicationDraft): string {
  return [
    draft.proposal.title.trim(),
    draft.collaboration.applicationKind === "spontanee" &&
    draft.collaboration.expertiseDetails.trim()
      ? `Précisions sur l’expertise : ${draft.collaboration.expertiseDetails.trim()}`
      : "",
    draft.proposal.presentation.trim(),
    draft.proposal.expectations.trim()
      ? `Attentes : ${draft.proposal.expectations.trim()}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function splitLinks(value: string): string[] | undefined {
  const links = value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return links.length > 0 ? links : undefined;
}

function formatSavedTime(): string {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

function statusLabel(status: ApplicationStatus): string {
  const labels: Record<ApplicationStatus, string> = {
    candidature_recue: "Candidature reçue",
    en_analyse: "En analyse",
    informations_complementaires_demandees:
      "Informations complémentaires demandées",
    preselectionnee: "Présélectionnée",
    evaluation_a_realiser: "Évaluation à réaliser",
    evaluation_en_cours: "Évaluation en cours",
    echange_demande: "Échange demandé",
    retenue_pour_discussion: "Retenue pour discussion",
    non_retenue: "Non retenue",
    a_recontacter: "À recontacter",
    retiree: "Retirée",
    archivee: "Archivée",
  };
  return labels[status];
}

function createError(code: ApiError["code"], message: string): ApiError {
  return { code, message };
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "La requête API a échoué.";
}

export { getErrorMessage };
