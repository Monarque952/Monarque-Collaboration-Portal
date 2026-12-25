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

export interface ConsentInput {
  kind: string;
  version: string;
}

export interface CreateCandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  nonSalaryAcknowledged: boolean;
  applicationType?: ApplicationType;
  phone?: string;
  ageDeclared?: number;
  city?: string;
  preferredCommunication?: "EMAIL" | "TELEGRAM" | "PHONE";
  primaryDomain: string;
  secondaryDomains?: string[];
  declaredLevel?: string;
  availability?: string;
  collaborationType?: string;
  summary: string;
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
  email: string;
  phone: string | null;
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
  accessToken: string;
  expiresAt: string;
}

export interface OfficialMessage {
  id: string;
  subject: string;
  body: string;
  createdAt: string;
}

export interface ApiHealth {
  status: "ok";
  service: string;
}
