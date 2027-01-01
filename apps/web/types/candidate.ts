import {
  ApplicationKind,
  ApplicationStatus,
  CollaborationMode,
  ContributionDomainId,
  DocumentCategory,
  ProfileType,
  TrackingTimelineStep,
} from "@/types/portal";

export type CandidateInformationInputType =
  "TEXT" | "LONG_TEXT" | "FILE" | "URL";

export interface CandidateInformationItem {
  key: string;
  label: string;
  description?: string | null;
  inputType: CandidateInformationInputType;
  required: boolean;
  acceptedMimeTypes: string[];
  maxSizeBytes?: number | null;
  fileCategory?: string | null;
  sortOrder: number;
}

export interface CandidateInformationResponse {
  id: string;
  revision: number;
  status: "DRAFT" | "SUBMITTED";
  answers: Record<string, unknown>;
  fileIds: Record<string, string[]>;
  submittedAt?: string | null;
  updatedAt?: string | null;
}

export interface CandidateInformationRequest {
  id: string;
  title: string;
  explanation: string;
  candidateMessage: string;
  status: "OPEN" | "RESPONDED" | "CLOSED" | "EXPIRED";
  dueAt?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  items: CandidateInformationItem[];
  response: CandidateInformationResponse | null;
}

/**
 * Contrats strictement réservés à l'espace candidat privé (/espace-candidat).
 *
 * Garantie d'isolation : ce modèle ne contient AUCUNE note privée interne,
 * AUCUN identifiant interne d'évaluateur et AUCUNE erreur d'intégration backend.
 */

export type CandidateApiErrorCode =
  | "NETWORK_ERROR"
  | "API_ERROR"
  | "INVALID_CODE"
  | "SESSION_EXPIRED"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "TOO_MANY_ATTEMPTS";

export interface CandidateApiError {
  code: CandidateApiErrorCode;
  message: string;
}

export type CandidateAuthStage =
  "unauthenticated" | "code_requested" | "authenticated" | "session_expired";

export interface CandidateCodeRequestPayload {
  reference: string;
  email: string;
}

export interface CandidateCodeRequestResult {
  reference: string;
  maskedEmail: string;
  expiresInMinutes: number;
  demoCodeHint?: string;
}

export interface CandidateCodeVerifyPayload {
  reference: string;
  email: string;
  code: string;
}

export interface CandidateNextStep {
  id: string;
  label: string;
  detail: string;
  isPrimary?: boolean;
}

export interface CandidateOfficialMessage {
  id: string;
  subject: string;
  body: string;
  sentAt: string;
  senderLabel: string;
  read: boolean;
  requiresAction?: boolean;
}

export interface CandidateAttachment {
  id: string;
  category: DocumentCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  statusLabel: "Ajouté" | "Vérifié" | "À renouveler";
  downloadUrl?: string;
}

export interface CandidateEvaluation {
  id: string;
  title: string;
  domainId: ContributionDomainId;
  instructions: string;
  formatLabel: string;
  dueLabel: string | null;
  status: "a_realiser" | "en_cours" | "soumise" | "examinee";
  submittedNote?: string;
  submittedLink?: string;
  submittedAt?: string;
}

export interface CandidateEditableProfile {
  phone: string;
  organization: string;
  websiteOrLinkedIn: string;
  collaborationMode: CollaborationMode;
  availabilityWindow: string;
  expectations: string;
  projectLinks: string;
}

export interface CandidatePrivacyRequest {
  type: "retrait" | "suppression";
  reason: string;
  requestedAt: string;
  statusLabel: "Demande enregistrée";
}

export interface CandidateConsent {
  kind: string;
  version: string;
  acceptedAt: string;
  revokedAt?: string | null;
}

export interface CandidateDossier {
  reference: string;
  status: ApplicationStatus;
  statusHeadline: string;
  statusMessage: string;
  profileType: ProfileType;
  fullName: string;
  email: string;
  applicationKind?: ApplicationKind;
  primaryDomain?: ContributionDomainId;
  expertiseFamily?: string;
  expertiseDetails?: string;
  secondaryDomain?: ContributionDomainId;
  proposalTitle: string;
  submittedAt: string;
  lastUpdatedAt: string;
  editableProfile: CandidateEditableProfile;
  nextSteps: CandidateNextStep[];
  timeline: TrackingTimelineStep[];
  officialMessages: CandidateOfficialMessage[];
  attachments: CandidateAttachment[];
  evaluations: CandidateEvaluation[];
  consents: CandidateConsent[];
  pendingPrivacyRequest: CandidatePrivacyRequest | null;
  informationRequests: CandidateInformationRequest[];
}

export type CandidatePreviewState =
  | "normal"
  | "loading"
  | "empty"
  | "network_error"
  | "api_error"
  | "session_expired"
  | "invalid_code"
  | "not_found";
