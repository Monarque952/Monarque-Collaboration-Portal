export type CandidateStatus =
  | "RECEIVED"
  | "IN_REVIEW"
  | "INFORMATION_REQUESTED"
  | "SHORTLISTED"
  | "EVALUATION_PENDING"
  | "EVALUATION"
  | "EVALUATION_IN_PROGRESS"
  | "DISCUSSION_REQUESTED"
  | "COLLABORATION_PROPOSED"
  | "NOT_SELECTED"
  | "TO_RECONTACT"
  | "WITHDRAWN"
  | "ARCHIVED";

export type ApplicationType = "TARGETED" | "SPONTANEOUS" | "RECOMMENDATION";
export type ApplicantProfileType = "PERSON" | "COLLECTIVE" | "ORGANIZATION";
export type CollaborationModeApi =
  "KOLWEZI" | "LUBUMBASHI" | "HYBRID" | "REMOTE";

export type CandidateFileCategory =
  | "PHOTO"
  | "CV"
  | "PORTFOLIO"
  | "PROJECT"
  | "CERTIFICATE"
  | "REFERENCE"
  | "COMMERCIAL_EXPERIENCE"
  | "SUPPORT_DEPLOYMENT"
  | "OTHER";

export type InformationRequestInputType = "TEXT" | "LONG_TEXT" | "FILE" | "URL";

export interface InformationRequestItem {
  key: string;
  label: string;
  description?: string | null;
  inputType: InformationRequestInputType;
  required: boolean;
  acceptedMimeTypes: string[];
  maxSizeBytes?: number | null;
  fileCategory?: CandidateFileCategory | string | null;
  sortOrder: number;
}

export interface InformationResponse {
  id: string;
  revision: number;
  status: "DRAFT" | "SUBMITTED";
  answers: Record<string, unknown>;
  fileIds: Record<string, string[]>;
  submittedAt?: string | null;
  updatedAt?: string | null;
}

export interface InformationRequest {
  id: string;
  title: string;
  explanation: string;
  candidateMessage: string;
  status: "OPEN" | "RESPONDED" | "CLOSED" | "EXPIRED";
  dueAt?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  items: InformationRequestItem[];
  response: InformationResponse | null;
}

export interface ConsentInput {
  kind: string;
  version: string;
}

export interface CreateCandidateInput {
  firstName: string;
  lastName: string;
  displayName?: string;
  email: string;
  nonSalaryAcknowledged: boolean;
  profileType?: ApplicantProfileType;
  currentRole?: string;
  applicationType?: ApplicationType;
  targetNeedId?: string;
  expertiseFamily?: string;
  collaborationMode?: CollaborationModeApi;
  proposalTitle?: string;
  phone?: string;
  telegramHandle?: string;
  ageDeclared?: number;
  city?: string;
  preferredCommunication?: "EMAIL" | "TELEGRAM" | "PHONE";
  /** @deprecated Compatibility alias for older API clients. */
  primaryDomain?: string;
  secondaryDomains?: string[];
  secondaryNeedIds?: string[];
  declaredLevel?: string;
  availability?: string;
  availabilityDetails?: string;
  collaborationType?: string;
  summary: string;
  presentation?: string;
  expectations?: string;
  workLanguages?: string;
  expertiseDetails?: string;
  aiUseDeclaration?: string;
  referralName?: string;
  referralEmail?: string;
  profileData?: string;
  portfolioUrls?: string[];
  consents: ConsentInput[];
}

export interface CandidateCreated {
  reference: string;
  status: CandidateStatus;
  createdAt: string;
}

export interface CandidateStatusResponse {
  reference: string;
  status: CandidateStatus;
  receivedAt: string;
  updatedAt: string;
}

export interface CandidateProfile {
  reference: string;
  firstName: string;
  lastName: string;
  displayName?: string | null;
  profileType?: ApplicantProfileType;
  currentRole?: string | null;
  email: string;
  phone: string | null;
  telegramHandle?: string | null;
  city: string | null;
  preferredCommunication: string | null;
  declaredLevel: string | null;
  availability: string | null;
  collaborationType: string | null;
  summary: string | null;
  aiUseDeclaration: string | null;
  status: CandidateStatus;
  createdAt: string;
  updatedAt: string;
  consents?: {
    kind: string;
    version: string;
    acceptedAt: string;
    revokedAt?: string | null;
  }[];
  organization?: string;
  websiteOrLinkedIn?: string;
  projectLinks?: string;
  applications?: {
    type: string;
    primaryDomain: string;
    secondaryDomains: string[];
    secondaryNeedIds?: string[];
    targetNeedId?: string | null;
    expertiseFamily?: string | null;
    expertiseDetails?: string | null;
    presentation?: string | null;
    expectations?: string | null;
    workLanguages?: string | null;
    availabilityDetails?: string | null;
    portfolioUrls: string[];
    collaborationMode?: CollaborationModeApi | null;
    proposalTitle?: string | null;
    profileData?: unknown;
  }[];
}

export interface CandidateFile {
  id: string;
  fileName: string;
  mimeType: string;
  category: CandidateFileCategory;
  sizeBytes: number | string;
  createdAt: string;
}

export interface CandidateDraft {
  data: Record<string, unknown>;
  expiresAt: string;
}

export interface AccessCodeVerification {
  expiresAt: string;
}

export interface OfficialMessage {
  id: string;
  subject: string;
  body: string;
  createdAt: string;
}

export interface AssessmentInvitation {
  id: string;
  status: string;
  expiresAt: string;
  template: {
    name: string;
    instructions: string;
    exercises: {
      id: string;
      title: string;
      instructions: string;
      mode: string;
    }[];
  };
}

export interface ApiHealth {
  status: "ok";
  service: string;
}
