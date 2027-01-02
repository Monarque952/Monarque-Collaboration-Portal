import { ApiError, apiFetch } from "@/src/lib/api/http";
import {
  ALL_OFFICIAL_STATUSES,
  getDomainLabel,
  getInitials,
  getModeLabel,
  getStatusLabel,
} from "@/lib/private-utils";
import type {
  ApplicationKind,
  ApplicationStatus,
  CollaborationMode,
  ContributionDomainId,
  DocumentCategory,
  ProfileType,
  TrackingTimelineStep,
} from "@/types/portal";
import type {
  InternalApiError,
  InternalApplicationDetail,
  InternalApplicationFilters,
  InternalApplicationSummary,
  InternalAuditEvent,
  InternalConsent,
  InternalEvaluationObservation,
  InternalDashboardKpis,
  InternalEvaluation,
  InternalIntegrationError,
  InternalInformationRequest,
  InternalOperatorProfile,
  InternalStatusTransitionOption,
} from "@/types/internal";

export const IS_INTERNAL_MOCK_MODE = false;

type BackendApplication = {
  type: string;
  primaryDomain: string;
  secondaryDomains?: string[];
  secondaryNeedIds?: string[];
  targetNeedId?: string | null;
  expertiseFamily?: string | null;
  expertiseDetails?: string | null;
  presentation?: string | null;
  expectations?: string | null;
  workLanguages?: string | null;
  availabilityDetails?: string | null;
  submittedAt: string;
  portfolioUrls?: string[];
  collaborationMode?: string | null;
  proposalTitle?: string | null;
  profileData?: unknown;
};
type BackendFile = {
  id: string;
  fileName: string;
  mimeType: string;
  category: string;
  sizeBytes: number | string | bigint | null;
  createdAt: string;
  updatedAt?: string;
  status?: string;
  driveFileId?: string | null;
};
type BackendInvitation = {
  id: string;
  status: string;
  expiresAt: string;
  createdAt: string;
  template: {
    name: string;
    domain: string;
    instructions: string;
    exercises: { mode: string }[];
  };
  submissions?: {
    content?: string | null;
    submittedAt: string;
    aiDeclaration?: unknown;
  }[];
  observations?: {
    id: string;
    notes: string;
    score?: number | null;
    author: string;
    createdAt: string;
  }[];
};
type BackendCandidate = {
  id: string;
  reference: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName?: string | null;
  profileType?: string | null;
  currentRole?: string | null;
  phone?: string | null;
  telegramHandle?: string | null;
  availability?: string | null;
  collaborationType?: string | null;
  summary?: string | null;
  city?: string | null;
  ageDeclared?: number | null;
  preferredCommunication?: string | null;
  declaredLevel?: string | null;
  aiUseDeclaration?: string | null;
  nonSalaryAcknowledged?: boolean;
  deletionRequestedAt?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  applications?: BackendApplication[];
  files?: BackendFile[];
  notes?: { id: string; body: string; author: string; createdAt: string }[];
  messages?: {
    id: string;
    subject: string;
    body: string;
    createdAt: string;
    createdBy?: string;
    deliveries?: {
      status: string;
      errorMessage?: string | null;
    }[];
  }[];
  consents?: {
    id: string;
    kind: string;
    version: string;
    acceptedAt: string;
  }[];
  auditEvents?: {
    id: string;
    eventType: string;
    occurredAt: string;
    metadata: unknown;
  }[];
  statusHistory?: {
    id: string;
    toStatus: string;
    changedBy: string;
    reason?: string | null;
    createdAt: string;
  }[];
  assessmentInvitations?: BackendInvitation[];
};

type BackendInformationRequest = InternalInformationRequest;

const BACKEND_STATUS: Record<ApplicationStatus, string> = {
  candidature_recue: "RECEIVED",
  en_analyse: "IN_REVIEW",
  informations_complementaires_demandees: "INFORMATION_REQUESTED",
  preselectionnee: "SHORTLISTED",
  evaluation_a_realiser: "EVALUATION_PENDING",
  evaluation_en_cours: "EVALUATION_IN_PROGRESS",
  echange_demande: "DISCUSSION_REQUESTED",
  retenue_pour_discussion: "COLLABORATION_PROPOSED",
  non_retenue: "NOT_SELECTED",
  a_recontacter: "TO_RECONTACT",
  retiree: "WITHDRAWN",
  archivee: "ARCHIVED",
};
const FRONT_STATUS: Record<string, ApplicationStatus> = Object.fromEntries(
  Object.entries(BACKEND_STATUS).map(([key, value]) => [value, key]),
) as Record<string, ApplicationStatus>;
FRONT_STATUS.EVALUATION = "evaluation_a_realiser";
const DOMAIN_IDS = new Set<ContributionDomainId>([
  "produit_analyse_metier",
  "developpement_logiciel",
  "design_ui_ux",
  "architecture_devops_securite",
  "qa_qualite",
  "documentation_formation",
  "support_deploiement",
  "ventes_marketing_operations",
]);

function normalizeDomain(value?: string): ContributionDomainId {
  const domain = (value ?? "").trim().toLowerCase() as ContributionDomainId;
  return DOMAIN_IDS.has(domain) ? domain : "produit_analyse_metier";
}

function normalizeApplicationOrientation(value?: string): string {
  const normalized = (value ?? "").trim().toLowerCase();
  return normalized || "autre_transversal";
}

function normalizeMode(value?: string): CollaborationMode {
  const mode = (value ?? "").trim().toLowerCase() as CollaborationMode;
  return ["kolwezi", "lubumbashi", "hybride", "a_distance"].includes(mode)
    ? mode
    : "a_distance";
}
function mapProfileType(value?: string | null): ProfileType {
  const type = (value ?? "").trim().toUpperCase();
  if (type === "COLLECTIVE" || type === "COLLECTIF") return "collectif";
  if (type === "ORGANIZATION" || type === "ORGANISATION") return "organisation";
  return "personne";
}
function normalizeCategory(value: string): DocumentCategory {
  const categories: Record<string, DocumentCategory> = {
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
  return categories[value] ?? "autre";
}
function parseProfileData(value: unknown): Record<string, unknown> {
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
function stringProfileValue(profile: Record<string, unknown>, key: string) {
  const value = profile[key];
  return typeof value === "string" ? value : "";
}
function dateLabel(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function dateTimeLabel(value: string): string {
  const date = new Date(value);
  return `${dateLabel(value)} · ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}
function mapError(error: unknown, fallback: string): InternalApiError {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return {
        code: "SESSION_EXPIRED",
        message: "Votre session interne a expiré. Reconnectez-vous.",
      };
    if (error.status === 403)
      return {
        code: "FORBIDDEN",
        message: "Votre compte ne dispose pas des droits requis.",
      };
    if (error.status === 404)
      return {
        code: "NOT_FOUND",
        message: "La ressource demandée est introuvable.",
      };
    return { code: "API_ERROR", message: error.message || fallback };
  }
  if (error instanceof TypeError)
    return {
      code: "NETWORK_ERROR",
      message: "Le service interne est momentanément inaccessible.",
    };
  return {
    code: "API_ERROR",
    message: error instanceof Error ? error.message : fallback,
  };
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    return await apiFetch<T>(path, init);
  } catch (error) {
    throw mapError(error, "La requête interne a échoué.");
  }
}
function mapStatus(value: string): ApplicationStatus {
  return FRONT_STATUS[value] ?? "candidature_recue";
}
function mapApplicationKind(value?: string): ApplicationKind {
  return value?.toUpperCase() === "TARGETED" ? "ciblee" : "spontanee";
}
function timeline(
  candidate: BackendCandidate,
  status: ApplicationStatus,
): TrackingTimelineStep[] {
  const currentIndex = ALL_OFFICIAL_STATUSES.indexOf(status);
  return ALL_OFFICIAL_STATUSES.slice(0, Math.max(currentIndex + 1, 1)).map(
    (step, index) => ({
      id: `${candidate.reference}-${step}`,
      status: step,
      title: getStatusLabel(step),
      description:
        index === currentIndex
          ? "Étape actuellement suivie par l’équipe MonarQue Group."
          : "Étape franchie dans le parcours du dossier.",
      dateLabel: index === 0 ? dateLabel(candidate.createdAt) : null,
      state: index < currentIndex ? "completed" : "current",
    }),
  );
}
function mapEvaluation(
  candidate: BackendCandidate,
  invitation: BackendInvitation,
): InternalEvaluation {
  const status = invitation.status.toUpperCase();
  const evaluationStatus: InternalEvaluation["status"] =
    status === "SUBMITTED"
      ? "soumise"
      : status === "REVIEWED"
        ? "examinee"
        : status === "STARTED"
          ? "en_cours"
          : "a_realiser";
  const content = invitation.submissions?.[0]?.content ?? "";
  return {
    id: invitation.id,
    applicationId: candidate.reference,
    reference: candidate.reference,
    candidateName: `${candidate.firstName} ${candidate.lastName}`,
    title: invitation.template.name,
    domainId: normalizeDomain(invitation.template.domain),
    formatLabel:
      invitation.template.exercises[0]?.mode ?? "Consignes professionnelles",
    assignedDate: dateLabel(invitation.createdAt),
    dueLabel: `Échéance : ${dateLabel(invitation.expiresAt)}`,
    status: evaluationStatus,
    summary: invitation.template.instructions,
    submittedLink: content.match(/https?:\/\/\S+/)?.[0],
    submittedAt: invitation.submissions?.[0]?.submittedAt,
    observations: (invitation.observations ?? []).map(
      (observation): InternalEvaluationObservation => ({
        id: observation.id,
        notes: observation.notes,
        score: observation.score ?? undefined,
        author: observation.author,
        createdAt: dateTimeLabel(observation.createdAt),
      }),
    ),
  };
}
function mapSummary(candidate: BackendCandidate): InternalApplicationSummary {
  const application = candidate.applications?.[0];
  const profile = parseProfileData(application?.profileData);
  const fullName =
    candidate.displayName?.trim() ||
    `${candidate.firstName} ${candidate.lastName}`.trim();
  return {
    id: candidate.reference,
    reference: candidate.reference,
    fullName,
    initials: getInitials(fullName),
    email: candidate.email,
    profileType: mapProfileType(
      candidate.profileType ?? stringProfileValue(profile, "profileType"),
    ),
    applicationKind: mapApplicationKind(application?.type),
    primaryDomain: normalizeApplicationOrientation(
      application?.expertiseFamily ?? application?.primaryDomain,
    ),
    expertiseFamily:
      application?.expertiseFamily ?? application?.primaryDomain ?? "",
    expertiseDetails: application?.expertiseDetails ?? "",
    secondaryDomain:
      (application?.secondaryNeedIds?.[0] ?? application?.secondaryDomains?.[0])
        ? normalizeApplicationOrientation(
            application.secondaryNeedIds?.[0] ??
              application.secondaryDomains?.[0],
          )
        : undefined,
    collaborationMode: normalizeMode(
      application?.collaborationMode ??
        stringProfileValue(profile, "collaborationMode") ??
        undefined,
    ),
    status: mapStatus(candidate.status),
    submittedAt: dateLabel(application?.submittedAt ?? candidate.createdAt),
    lastUpdatedAt: dateLabel(candidate.updatedAt),
    lastUpdatedSortKey: new Date(candidate.updatedAt).getTime(),
    documentsCount: candidate.files?.length ?? 0,
    unreadNotesCount: candidate.notes?.length ?? 0,
    hasPendingEvaluation: (candidate.assessmentInvitations ?? []).some(
      (item) => item.status !== "REVIEWED",
    ),
  };
}
function mapDetail(candidate: BackendCandidate): InternalApplicationDetail {
  const summary = mapSummary(candidate);
  const application = candidate.applications?.[0];
  const profile = parseProfileData(application?.profileData);
  const projectLinks =
    application?.portfolioUrls?.filter(Boolean).join("\n") ?? "";
  return {
    ...summary,
    phone: candidate.phone ?? "",
    telegramHandle: candidate.telegramHandle ?? "",
    currentRole: candidate.currentRole ?? "",
    organization: stringProfileValue(profile, "organization"),
    representativeRole: stringProfileValue(profile, "representativeRole"),
    websiteOrLinkedIn: stringProfileValue(profile, "websiteOrLinkedIn"),
    availabilityWindow: candidate.availability ?? "",
    availabilityDetails: application?.availabilityDetails ?? "",
    workLanguages: application?.workLanguages ?? "",
    expertiseDetails: application?.expertiseDetails ?? "",
    proposalTitle:
      application?.proposalTitle ||
      stringProfileValue(profile, "proposalTitle") ||
      "Candidature de collaboration",
    presentation: application?.presentation ?? candidate.summary ?? "",
    expectations:
      application?.expectations ?? stringProfileValue(profile, "expectations"),
    projectLinks,
    timeline: timeline(candidate, summary.status),
    statusHistory: (candidate.statusHistory ?? []).map((entry) => ({
      id: entry.id,
      status: mapStatus(entry.toStatus),
      changedAt: dateTimeLabel(entry.createdAt),
      changedByLabel: entry.changedBy,
      comment: entry.reason ?? "Mise à jour du statut.",
    })),
    attachments: (candidate.files ?? []).map((file) => ({
      id: file.id,
      applicationId: candidate.reference,
      reference: candidate.reference,
      candidateName: summary.fullName,
      category: normalizeCategory(file.category),
      fileName: file.fileName,
      mimeType: file.mimeType,
      sizeBytes: Number(file.sizeBytes ?? 0),
      uploadedAt: dateTimeLabel(file.createdAt),
      storageStatus:
        file.status === "UPLOAD_FAILED"
          ? "erreur_sync"
          : file.status === "AVAILABLE"
            ? "disponible"
            : "synchronisation",
      downloadUrl:
        file.status === "AVAILABLE" && file.driveFileId
          ? `/api/admin/candidates/${encodeURIComponent(candidate.reference)}/files/${encodeURIComponent(file.id)}/download`
          : undefined,
    })),
    evaluations: (candidate.assessmentInvitations ?? []).map((item) =>
      mapEvaluation(candidate, item),
    ),
    officialMessages: (candidate.messages ?? []).map((message) => ({
      id: message.id,
      applicationId: candidate.reference,
      reference: candidate.reference,
      candidateName: summary.fullName,
      subject: message.subject,
      body: message.body,
      sentAt: dateTimeLabel(message.createdAt),
      sentByLabel: message.createdBy ?? "MonarQue Group",
      deliveryStatus:
        message.deliveries?.[0]?.status === "FAILED"
          ? "echec"
          : message.deliveries?.[0]?.status === "PENDING"
            ? "en_attente"
            : "envoye",
      deliveryError: message.deliveries?.[0]?.errorMessage ?? undefined,
    })),
    privateNotes: (candidate.notes ?? []).map((note) => ({
      id: note.id,
      body: note.body,
      createdAt: dateTimeLabel(note.createdAt),
      authorLabel: note.author,
    })),
    nextAction: {
      label: getStatusLabel(summary.status),
      detail:
        "Consulter le dossier et appliquer la prochaine décision documentée.",
      ctaLabel: "Ouvrir le dossier",
      targetTab: "apercu",
    },
    ageDeclared: candidate.ageDeclared ?? undefined,
    city: candidate.city ?? "",
    preferredCommunication: candidate.preferredCommunication ?? "",
    declaredLevel: candidate.declaredLevel ?? "",
    aiUseDeclaration: candidate.aiUseDeclaration ?? "",
    nonSalaryAcknowledged: candidate.nonSalaryAcknowledged ?? false,
    consents: (candidate.consents ?? []).map((consent): InternalConsent => ({
      id: consent.id,
      kind: consent.kind,
      version: consent.version,
      acceptedAt: dateTimeLabel(consent.acceptedAt),
    })),
    auditEvents: (candidate.auditEvents ?? []).map(
      (event): InternalAuditEvent => ({
        id: event.id,
        eventType: event.eventType,
        occurredAt: dateTimeLabel(event.occurredAt),
        metadata: event.metadata,
      }),
    ),
    informationRequests: [],
    privacyRequest: candidate.deletionRequestedAt
      ? {
          type: "suppression",
          reason: "Demande reçue depuis l’espace candidat.",
          requestedAt: dateTimeLabel(candidate.deletionRequestedAt),
        }
      : undefined,
  };
}

export async function fetchInternalSession(): Promise<InternalOperatorProfile> {
  const session = await request<{
    authenticated: true;
    role: string;
    subject: string;
  }>("internal-auth/session");
  const fullName = session.subject || "Opérateur MonarQue Group";
  return {
    fullName,
    initials: getInitials(fullName),
    roleLabel:
      session.role === "DECISION_MAKER" ? "Décideur final" : "Réviseur",
    email: session.subject,
    role: session.role === "DECISION_MAKER" ? "DECISION_MAKER" : "REVIEWER",
  };
}
export async function logoutInternal(): Promise<void> {
  await request<{ loggedOut: true }>("internal-auth/logout", {
    method: "POST",
  });
}
export async function fetchInternalApplications(
  filters: InternalApplicationFilters,
): Promise<InternalApplicationSummary[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", BACKEND_STATUS[filters.status]);
  if (filters.domain) params.set("primaryDomain", filters.domain);
  const candidates = await request<BackendCandidate[]>(
    `admin/candidates?${params.toString()}`,
  );
  const query = filters.search.trim().toLowerCase();
  return candidates
    .map(mapSummary)
    .filter(
      (item) =>
        (!filters.mode || item.collaborationMode === filters.mode) &&
        (!query ||
          [
            item.reference,
            item.fullName,
            item.email,
            getDomainLabel(item.expertiseFamily),
            getDomainLabel(item.primaryDomain),
            getStatusLabel(item.status),
            getModeLabel(item.collaborationMode),
          ]
            .join(" ")
            .toLowerCase()
            .includes(query)),
    )
    .sort((a, b) =>
      filters.sortBy === "name"
        ? a.fullName.localeCompare(b.fullName, "fr")
        : filters.sortBy === "oldest"
          ? a.lastUpdatedSortKey - b.lastUpdatedSortKey
          : b.lastUpdatedSortKey - a.lastUpdatedSortKey,
    );
}
export async function fetchInternalApplicationDetail(
  reference: string,
): Promise<InternalApplicationDetail> {
  const [candidate, informationRequests] = await Promise.all([
    request<BackendCandidate>(
      `admin/candidates/${encodeURIComponent(reference)}`,
    ),
    fetchInternalInformationRequests(reference),
  ]);
  return { ...mapDetail(candidate), informationRequests };
}

export async function fetchInternalInformationRequests(
  reference: string,
): Promise<InternalInformationRequest[]> {
  return request<BackendInformationRequest[]>(
    `admin/candidates/${encodeURIComponent(reference)}/information-requests`,
  );
}

export type CreateInternalInformationRequestInput = {
  title: string;
  explanation: string;
  candidateMessage: string;
  dueAt?: string;
  items: Array<{
    key: string;
    label: string;
    description?: string;
    inputType: InternalInformationRequest["items"][number]["inputType"];
    required?: boolean;
    acceptedMimeTypes?: string[];
    maxSizeBytes?: number;
    fileCategory?: string;
  }>;
};

export async function createInternalInformationRequest(
  reference: string,
  payload: CreateInternalInformationRequestInput,
): Promise<InternalInformationRequest[]> {
  await request(
    `admin/candidates/${encodeURIComponent(reference)}/information-requests`,
    { method: "POST", body: JSON.stringify(payload) },
  );
  return fetchInternalInformationRequests(reference);
}

export async function remindInternalInformationRequest(
  reference: string,
  requestId: string,
  message?: string,
): Promise<InternalInformationRequest[]> {
  await request(
    `admin/candidates/${encodeURIComponent(reference)}/information-requests/${encodeURIComponent(requestId)}/reminders`,
    { method: "POST", body: JSON.stringify({ message }) },
  );
  return fetchInternalInformationRequests(reference);
}

export async function closeInternalInformationRequest(
  reference: string,
  requestId: string,
  reason: string,
): Promise<InternalInformationRequest[]> {
  await request(
    `admin/candidates/${encodeURIComponent(reference)}/information-requests/${encodeURIComponent(requestId)}/close`,
    { method: "PATCH", body: JSON.stringify({ reason }) },
  );
  return fetchInternalInformationRequests(reference);
}

export async function fetchInternalStatusOptions(reference: string): Promise<{
  currentStatus: ApplicationStatus;
  ruleVersion: string;
  options: InternalStatusTransitionOption[];
}> {
  const response = await request<{
    currentStatus: string;
    ruleVersion: string;
    options: Array<{
      to: string;
      allowedRoles: Array<"REVIEWER" | "DECISION_MAKER">;
      requiresReason: boolean;
      requiresHumanDecision: boolean;
      version: string;
    }>;
  }>(`admin/candidates/${encodeURIComponent(reference)}/status-options`);

  return {
    currentStatus: mapStatus(response.currentStatus),
    ruleVersion: response.ruleVersion,
    options: response.options.map((option) => ({
      to: mapStatus(option.to),
      label: getStatusLabel(mapStatus(option.to)),
      allowedRoles: option.allowedRoles,
      requiresReason: option.requiresReason,
      requiresHumanDecision: option.requiresHumanDecision,
      ruleVersion: option.version,
    })),
  };
}
export async function fetchAllInternalDetailsForViews(): Promise<
  InternalApplicationDetail[]
> {
  const summaries = await fetchInternalApplications({
    search: "",
    domain: "",
    status: "",
    mode: "",
    sortBy: "recent",
  });
  return Promise.all(
    summaries.map((item) => fetchInternalApplicationDetail(item.reference)),
  );
}
export async function fetchInternalDashboard(): Promise<InternalDashboardKpis> {
  const applications = await fetchInternalApplications({
    search: "",
    domain: "",
    status: "",
    mode: "",
    sortBy: "recent",
  });
  const byDomain = new Map<string, number>();
  const byMode = new Map<CollaborationMode, number>();
  for (const item of applications) {
    const orientation = item.expertiseFamily || item.primaryDomain;
    byDomain.set(orientation, (byDomain.get(orientation) ?? 0) + 1);
    byMode.set(
      item.collaborationMode,
      (byMode.get(item.collaborationMode) ?? 0) + 1,
    );
  }
  return {
    total: applications.length,
    enAnalyse: applications.filter((item) =>
      ["candidature_recue", "en_analyse"].includes(item.status),
    ).length,
    preselectionnees: applications.filter((item) =>
      ["preselectionnee", "retenue_pour_discussion"].includes(item.status),
    ).length,
    aFinaliser: applications.filter((item) =>
      [
        "informations_complementaires_demandees",
        "evaluation_a_realiser",
        "evaluation_en_cours",
        "echange_demande",
      ].includes(item.status),
    ).length,
    evaluationsEnAttente: applications.filter(
      (item) => item.hasPendingEvaluation,
    ).length,
    integrationErrorsCount: 0,
    byDomain: [...byDomain.entries()].map(([domainId, count]) => ({
      domainId,
      count,
    })),
    byMode: [...byMode.entries()].map(([mode, count]) => ({ mode, count })),
  };
}
export async function updateInternalApplicationStatus(
  id: string,
  status: ApplicationStatus,
  comment: string,
  idempotencyKey: string,
): Promise<InternalApplicationDetail> {
  await request(`admin/candidates/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({
      status: BACKEND_STATUS[status],
      reason: comment.trim(),
    }),
  });
  return fetchInternalApplicationDetail(id);
}
export async function addInternalPrivateNote(
  id: string,
  body: string,
): Promise<InternalApplicationDetail> {
  await request(`admin/candidates/${encodeURIComponent(id)}/notes`, {
    method: "POST",
    body: JSON.stringify({ body: body.trim() }),
  });
  return fetchInternalApplicationDetail(id);
}
export async function sendInternalOfficialMessage(
  id: string,
  payload: { subject: string; body: string },
): Promise<InternalApplicationDetail> {
  await request(`candidates/${encodeURIComponent(id)}/messages`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return fetchInternalApplicationDetail(id);
}
export async function createInternalEvaluation(
  id: string,
  payload: { title: string; formatLabel: string; summary: string },
): Promise<InternalApplicationDetail> {
  const template = await request<{ id: string }>(
    "admin/assessments/templates",
    {
      method: "POST",
      body: JSON.stringify({
        name: payload.title.trim(),
        domain: "à préciser",
        instructions: payload.summary.trim() || payload.formatLabel.trim(),
        exercises: [
          {
            title: payload.title.trim(),
            instructions: payload.summary.trim() || payload.formatLabel.trim(),
            mode: "PROFESSIONAL",
          },
        ],
      }),
    },
  );
  await request(
    `admin/assessments/candidates/${encodeURIComponent(id)}/invitations`,
    {
      method: "POST",
      body: JSON.stringify({
        templateId: template.id,
        expiresAt: new Date(
          Date.now() + 14 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      }),
    },
  );
  return fetchInternalApplicationDetail(id);
}
export async function updateInternalEvaluationStatus(
  id: string,
  evaluationId: string,
  status: InternalEvaluation["status"],
): Promise<InternalApplicationDetail> {
  const backendStatus =
    status === "en_cours"
      ? "STARTED"
      : status === "examinee"
        ? "REVIEWED"
        : status === "soumise"
          ? "SUBMITTED"
          : "PENDING";
  await request(
    `admin/assessments/invitations/${encodeURIComponent(evaluationId)}/status`,
    { method: "PATCH", body: JSON.stringify({ status: backendStatus }) },
  );
  return fetchInternalApplicationDetail(id);
}
export async function fetchIntegrationErrors(): Promise<
  InternalIntegrationError[]
> {
  const [files, communications, notifications] = await Promise.all([
    request<BackendFile[]>("admin/operations/failed-uploads"),
    request<
      {
        id: string;
        createdAt: string;
        errorMessage?: string | null;
        message: {
          subject: string;
          candidate: { reference: string; firstName: string; lastName: string };
        };
      }[]
    >("admin/operations/failed-communications"),
    request<
      {
        id: string;
        eventType: string;
        recipient: string;
        status: string;
        attemptCount: number;
        lastErrorMessage?: string | null;
        createdAt: string;
        candidate?: {
          reference: string;
          firstName: string;
          lastName: string;
        } | null;
      }[]
    >("admin/operations/notifications"),
  ]);
  return [
    ...files.map((file): InternalIntegrationError => ({
      id: file.id,
      service: "Stockage documentaire",
      reference: null,
      occurredAt: dateTimeLabel(file.updatedAt ?? file.createdAt),
      severity: "haute",
      summary: `Échec du téléversement de ${file.fileName}`,
      technicalHint:
        "Le fichier doit être vérifié ou téléversé à nouveau depuis le dossier candidat.",
      status: "a_traiter",
      retryCount: 0,
      retryable: false,
    })),
    ...communications.map((delivery) => ({
      id: delivery.id,
      service: "E-mail (SMTP)" as const,
      reference: delivery.message.candidate.reference,
      occurredAt: dateTimeLabel(delivery.createdAt),
      severity: "haute" as const,
      summary: `Échec de l’envoi de « ${delivery.message.subject} »`,
      technicalHint:
        delivery.errorMessage ??
        "Le message doit être vérifié puis renvoyé depuis le dossier candidat.",
      status: "a_traiter" as const,
      retryCount: 0,
      retryable: false,
    })),
    ...notifications.map((job): InternalIntegrationError => ({
      id: job.id,
      service: "E-mail (SMTP)",
      reference: job.candidate?.reference ?? null,
      occurredAt: dateTimeLabel(job.createdAt),
      severity: "haute",
      summary: `Échec de notification (${job.eventType})`,
      technicalHint:
        job.lastErrorMessage ??
        "La notification est conservée dans la file et peut être relancée.",
      status: job.status === "DEAD" ? "a_traiter" : "relancee",
      retryCount: job.attemptCount,
      retryable: true,
    })),
  ];
}

export async function addInternalEvaluationObservation(
  invitationId: string,
  notes: string,
  score?: number,
): Promise<void> {
  await request(
    `admin/assessments/invitations/${encodeURIComponent(invitationId)}/observations`,
    {
      method: "POST",
      body: JSON.stringify({ notes: notes.trim(), score }),
    },
  );
}

export async function fetchRetentionCandidates(): Promise<
  import("@/types/internal").InternalRetentionCandidate[]
> {
  const candidates = await request<
    { id: string; reference: string; status: string; createdAt: string }[]
  >("admin/operations/retention-candidates");
  return candidates.map((candidate) => ({
    ...candidate,
    createdAt: dateLabel(candidate.createdAt),
  }));
}

export async function cleanExpiredAccessRecords(): Promise<{
  accessCodes: number;
  sessions: number;
}> {
  return request("admin/operations/access-records/cleanup", { method: "POST" });
}
export async function retryIntegrationError(
  id: string,
): Promise<InternalIntegrationError[]> {
  await request(
    `admin/operations/notifications/${encodeURIComponent(id)}/retry`,
    {
      method: "POST",
    },
  );
  return fetchIntegrationErrors();
}
export function resetInternalDemoState(): void {
  // No demo state exists in the production adapter.
}
