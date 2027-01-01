import type {
  AccessCodeVerification,
  AssessmentInvitation,
  ApiHealth,
  CandidateCreated,
  CandidateDraft,
  CandidateFile,
  CandidateFileCategory,
  CandidateProfile,
  CandidateStatusResponse,
  CreateCandidateInput,
  InformationRequest,
  InformationResponse,
  OfficialMessage,
} from "./contracts";
import { apiFetch, apiFetchBlob } from "./http";

export const collaborationApi = {
  health: () => apiFetch<ApiHealth>("health"),

  createCandidate: (input: CreateCandidateInput) =>
    apiFetch<CandidateCreated>("candidates", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  getCandidateStatus: (reference: string) =>
    apiFetch<CandidateStatusResponse>(
      `candidates/${encodeURIComponent(reference)}/status`,
    ),

  requestAccessCode: (reference: string, email: string) =>
    apiFetch<{ accepted: true }>(
      `candidates/${encodeURIComponent(reference)}/access/request`,
      { method: "POST", body: JSON.stringify({ email }) },
    ),

  verifyAccessCode: (reference: string, email: string, code: string) =>
    apiFetch<AccessCodeVerification>("candidates/access/verify", {
      method: "POST",
      body: JSON.stringify({ reference, email, code }),
    }),

  revokeAccess: () =>
    apiFetch<{ revoked: true }>("candidates/access/revoke", {
      method: "POST",
    }),

  getMyProfile: (reference: string) =>
    apiFetch<CandidateProfile>(
      `candidates/${encodeURIComponent(reference)}/me`,
    ),

  getMyProfileFromSession: () => apiFetch<CandidateProfile>("candidates/me"),

  updateMyProfile: (reference: string, input: Partial<CandidateProfile>) =>
    apiFetch<{ reference: string; updatedAt: string }>(
      `candidates/${encodeURIComponent(reference)}/me`,
      { method: "PATCH", body: JSON.stringify(input) },
    ),

  requestDeletion: (reference: string) =>
    apiFetch<{ requested: true }>(
      `candidates/${encodeURIComponent(reference)}/me`,
      { method: "DELETE" },
    ),

  revokeConsent: (reference: string, kind: string) =>
    apiFetch<{ revoked: true; kind: string; revokedAt: string }>(
      "candidates/" +
        encodeURIComponent(reference) +
        "/me/consents/" +
        encodeURIComponent(kind),
      { method: "DELETE" },
    ),

  saveDraft: (data: Record<string, unknown>, remember: boolean) =>
    apiFetch<{ saved: boolean; expiresAt: string | null }>("candidate-drafts", {
      method: "POST",
      body: JSON.stringify({ data, remember }),
    }),

  getDraft: () => apiFetch<CandidateDraft | null>("candidate-drafts"),

  deleteDraft: () =>
    apiFetch<{ cleared: true }>("candidate-drafts", { method: "DELETE" }),

  uploadFile: (
    reference: string,
    file: File,
    category: CandidateFileCategory,
    context?: { informationRequestId: string; informationItemKey: string },
  ) => {
    const body = new FormData();
    body.append("file", file);
    body.append("category", category);
    if (context) {
      body.append("informationRequestId", context.informationRequestId);
      body.append("informationItemKey", context.informationItemKey);
    }
    return apiFetch<CandidateFile>(
      `candidates/${encodeURIComponent(reference)}/files`,
      { method: "POST", body },
    );
  },

  listFiles: (reference: string) =>
    apiFetch<CandidateFile[]>(
      `candidates/${encodeURIComponent(reference)}/files`,
    ),

  downloadFile: (reference: string, fileId: string) =>
    apiFetchBlob(
      `candidates/${encodeURIComponent(reference)}/files/${encodeURIComponent(fileId)}/download`,
    ),

  deleteFile: (reference: string, fileId: string) =>
    apiFetch<{ deleted: true }>(
      `candidates/${encodeURIComponent(reference)}/files/${encodeURIComponent(fileId)}`,
      { method: "DELETE" },
    ),

  listInformationRequests: (reference: string) =>
    apiFetch<InformationRequest[]>(
      `candidates/${encodeURIComponent(reference)}/information-requests`,
    ),

  getInformationRequest: (reference: string, requestId: string) =>
    apiFetch<InformationRequest>(
      `candidates/${encodeURIComponent(reference)}/information-requests/${encodeURIComponent(requestId)}`,
    ),

  saveInformationResponse: (
    reference: string,
    requestId: string,
    payload: {
      answers: Record<string, unknown>;
      fileIds?: Record<string, string[]>;
    },
  ) =>
    apiFetch<InformationResponse>(
      `candidates/${encodeURIComponent(reference)}/information-requests/${encodeURIComponent(requestId)}/response`,
      { method: "PUT", body: JSON.stringify(payload) },
    ),

  submitInformationResponse: (
    reference: string,
    requestId: string,
    payload: {
      answers: Record<string, unknown>;
      fileIds?: Record<string, string[]>;
    },
  ) =>
    apiFetch<InformationResponse>(
      `candidates/${encodeURIComponent(reference)}/information-requests/${encodeURIComponent(requestId)}/response/submit`,
      { method: "POST", body: JSON.stringify(payload) },
    ),

  listMessages: (reference: string) =>
    apiFetch<OfficialMessage[]>(
      `candidates/${encodeURIComponent(reference)}/messages`,
    ),

  listAssessments: (reference: string) =>
    apiFetch<AssessmentInvitation[]>(
      `candidates/${encodeURIComponent(reference)}/assessments`,
    ),

  submitAssessment: (
    reference: string,
    invitationId: string,
    input: { content?: string; aiDeclaration?: Record<string, unknown> },
  ) =>
    apiFetch<{ id: string }>(
      `candidates/${encodeURIComponent(reference)}/assessments/${encodeURIComponent(invitationId)}/submissions`,
      { method: "POST", body: JSON.stringify(input) },
    ),
};
