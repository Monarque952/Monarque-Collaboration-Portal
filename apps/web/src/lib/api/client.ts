import type {
  AccessCodeVerification,
  ApiHealth,
  CandidateCreated,
  CandidateDraft,
  CandidateFile,
  CandidateFileCategory,
  CandidateProfile,
  CandidateStatusResponse,
  CreateCandidateInput,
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

  getMyProfile: (reference: string) =>
    apiFetch<CandidateProfile>(
      `candidates/${encodeURIComponent(reference)}/me`,
    ),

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
  ) => {
    const body = new FormData();
    body.append("file", file);
    body.append("category", category);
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

  listMessages: (reference: string) =>
    apiFetch<OfficialMessage[]>(
      `candidates/${encodeURIComponent(reference)}/messages`,
    ),
};
