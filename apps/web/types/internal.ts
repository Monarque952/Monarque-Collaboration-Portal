import {
  ApplicationKind,
  ApplicationStatus,
  CollaborationMode,
  ContributionDomainId,
  DocumentCategory,
  ProfileType,
  TrackingTimelineStep,
} from "@/types/portal";

/**
 * Contrats strictement réservés à l'espace interne MonarQue Group (/interne).
 *
 * Aucun token d'administration ne transite par le navigateur :
 * toutes les requêtes reposent sur la session serveur HttpOnly.
 */

export type InternalApiErrorCode =
  | "NETWORK_ERROR"
  | "API_ERROR"
  | "FORBIDDEN"
  | "SESSION_EXPIRED"
  | "NOT_FOUND"
  | "VALIDATION_ERROR";

export interface InternalApiError {
  code: InternalApiErrorCode;
  message: string;
}

export type InternalNavSection =
  | "dashboard"
  | "candidatures"
  | "evaluations"
  | "messages"
  | "documents"
  | "erreurs"
  | "operations";

export type InternalDetailTab =
  "apercu" | "pieces" | "evaluations" | "messages" | "notes" | "informations";

export type InternalInformationInputType =
  "TEXT" | "LONG_TEXT" | "FILE" | "URL";

export interface InternalInformationItem {
  key: string;
  label: string;
  description?: string | null;
  inputType: InternalInformationInputType;
  required: boolean;
  acceptedMimeTypes: string[];
  maxSizeBytes?: number | null;
  fileCategory?: string | null;
  sortOrder: number;
}

export interface InternalInformationResponse {
  id: string;
  revision: number;
  status: "DRAFT" | "SUBMITTED";
  answers: Record<string, unknown>;
  fileIds: Record<string, string[]>;
  submittedAt?: string | null;
  updatedAt?: string | null;
}

export interface InternalInformationRequest {
  id: string;
  title: string;
  explanation: string;
  candidateMessage: string;
  status: "OPEN" | "RESPONDED" | "CLOSED" | "EXPIRED";
  dueAt?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  items: InternalInformationItem[];
  response: InternalInformationResponse | null;
  responses?: InternalInformationResponse[];
  reminders?: Array<{
    id: string;
    status: string;
    message?: string | null;
    sentAt: string;
    deliveredAt?: string | null;
    errorMessage?: string | null;
  }>;
}

export interface InternalOperatorProfile {
  fullName: string;
  initials: string;
  roleLabel: string;
  email: string;
  role: "REVIEWER" | "DECISION_MAKER";
}

export interface InternalConsent {
  id: string;
  kind: string;
  version: string;
  acceptedAt: string;
}

export interface InternalAuditEvent {
  id: string;
  eventType: string;
  occurredAt: string;
  metadata: unknown;
}

export interface InternalDashboardKpis {
  total: number;
  enAnalyse: number;
  preselectionnees: number;
  aFinaliser: number;
  evaluationsEnAttente: number;
  integrationErrorsCount: number;
  byDomain: { domainId: string; count: number }[];
  byMode: { mode: CollaborationMode; count: number }[];
}

export interface InternalAttachment {
  id: string;
  applicationId: string;
  reference: string;
  candidateName: string;
  category: DocumentCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  storageStatus: "disponible" | "synchronisation" | "erreur_sync";
  downloadUrl?: string;
}

export interface InternalEvaluationObservation {
  id: string;
  notes: string;
  score?: number;
  author: string;
  createdAt: string;
}

export interface InternalEvaluation {
  id: string;
  applicationId: string;
  reference: string;
  candidateName: string;
  title: string;
  domainId: ContributionDomainId;
  formatLabel: string;
  assignedDate: string;
  dueLabel: string | null;
  status: "planifiee" | "a_realiser" | "en_cours" | "soumise" | "examinee";
  summary?: string;
  submittedLink?: string;
  submittedAt?: string;
  observations: InternalEvaluationObservation[];
}

export interface InternalOfficialMessage {
  id: string;
  applicationId: string;
  reference: string;
  candidateName: string;
  subject: string;
  body: string;
  sentAt: string;
  sentByLabel: string;
  deliveryStatus: "envoye" | "en_attente" | "echec";
  deliveryError?: string;
}

export interface InternalPrivateNote {
  id: string;
  body: string;
  createdAt: string;
  authorLabel: string;
}

export interface InternalNextAction {
  label: string;
  detail: string;
  ctaLabel: string;
  targetTab: InternalDetailTab;
  dueLabel?: string;
}

export interface InternalStatusHistoryEntry {
  id: string;
  status: ApplicationStatus;
  changedAt: string;
  changedByLabel: string;
  comment: string;
}

export interface InternalStatusTransitionOption {
  to: ApplicationStatus;
  label: string;
  allowedRoles: Array<"REVIEWER" | "DECISION_MAKER">;
  requiresReason: boolean;
  requiresHumanDecision: boolean;
  ruleVersion: string;
}

export interface InternalApplicationSummary {
  id: string;
  reference: string;
  fullName: string;
  initials: string;
  email: string;
  profileType: ProfileType;
  applicationKind: ApplicationKind;
  /** Compatibility field; use expertiseFamily for the displayed orientation. */
  primaryDomain: string;
  expertiseFamily: string;
  expertiseDetails: string;
  secondaryDomain?: string;
  collaborationMode: CollaborationMode;
  status: ApplicationStatus;
  submittedAt: string;
  lastUpdatedAt: string;
  lastUpdatedSortKey: number;
  documentsCount: number;
  unreadNotesCount: number;
  hasPendingEvaluation: boolean;
}

export interface InternalApplicationDetail extends InternalApplicationSummary {
  phone: string;
  telegramHandle: string;
  currentRole: string;
  organization: string;
  representativeRole: string;
  websiteOrLinkedIn: string;
  availabilityWindow: string;
  availabilityDetails: string;
  workLanguages: string;
  expertiseDetails: string;
  proposalTitle: string;
  presentation: string;
  expectations: string;
  projectLinks: string;
  timeline: TrackingTimelineStep[];
  statusHistory: InternalStatusHistoryEntry[];
  attachments: InternalAttachment[];
  evaluations: InternalEvaluation[];
  officialMessages: InternalOfficialMessage[];
  privateNotes: InternalPrivateNote[];
  ageDeclared?: number;
  city: string;
  preferredCommunication: string;
  declaredLevel: string;
  aiUseDeclaration: string;
  nonSalaryAcknowledged: boolean;
  consents: InternalConsent[];
  auditEvents: InternalAuditEvent[];
  informationRequests: InternalInformationRequest[];
  nextAction: InternalNextAction;
  privacyRequest?: {
    type: "retrait" | "suppression";
    reason: string;
    requestedAt: string;
  };
}

export interface InternalIntegrationError {
  id: string;
  service:
    | "E-mail (SMTP)"
    | "Stockage documentaire"
    | "Notification portail"
    | "Synchronisation dossier";
  reference: string | null;
  occurredAt: string;
  severity: "haute" | "moyenne";
  summary: string;
  technicalHint: string;
  status: "a_traiter" | "relancee" | "resolue";
  retryCount: number;
  retryable?: boolean;
}

export interface InternalRetentionCandidate {
  id: string;
  reference: string;
  status: string;
  createdAt: string;
}

export interface InternalFailedCommunication {
  id: string;
  reference: string;
  candidateName: string;
  subject: string;
  errorMessage?: string;
  occurredAt: string;
}

export interface InternalApplicationFilters {
  search: string;
  domain: string;
  status: ApplicationStatus | "";
  mode: CollaborationMode | "";
  sortBy: "recent" | "oldest" | "name";
}

export type InternalPreviewState =
  | "normal"
  | "loading"
  | "empty"
  | "network_error"
  | "api_error"
  | "forbidden"
  | "session_expired"
  | "not_found";
