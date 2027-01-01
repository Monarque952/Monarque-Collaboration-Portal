"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileUp, Info, Send, UploadCloud } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/FormControls";
import { formatBytes } from "@/lib/private-utils";
import type {
  CandidateApiError,
  CandidateInformationItem,
  CandidateInformationRequest,
} from "@/types/candidate";
import type { CandidateFileCategory } from "@/src/lib/api/contracts";

type ResponsePayload = {
  answers: Record<string, unknown>;
  fileIds: Record<string, string[]>;
};

export interface CandidateInformationRequestsProps {
  requests: CandidateInformationRequest[];
  onSaveDraft: (requestId: string, payload: ResponsePayload) => Promise<void>;
  onSubmit: (requestId: string, payload: ResponsePayload) => Promise<void>;
  onUploadFile: (
    requestId: string,
    itemKey: string,
    file: File,
    category: CandidateFileCategory,
  ) => Promise<CandidateInformationRequest[]>;
}

function statusLabel(status: CandidateInformationRequest["status"]): string {
  return {
    OPEN: "À compléter",
    RESPONDED: "Réponse transmise",
    CLOSED: "Clôturée",
    EXPIRED: "Échue",
  }[status];
}

function dateLabel(value?: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function defaultAnswers(
  request: CandidateInformationRequest,
): Record<string, unknown> {
  return request.response?.answers ?? {};
}

function defaultFileIds(
  request: CandidateInformationRequest,
): Record<string, string[]> {
  return request.response?.fileIds ?? {};
}

export function CandidateInformationRequests({
  requests,
  onSaveDraft,
  onSubmit,
  onUploadFile,
}: CandidateInformationRequestsProps) {
  const actionable =
    requests.find((request) => request.status === "OPEN") ?? requests[0];
  const [selectedId, setSelectedId] = useState(actionable?.id ?? "");
  const selected =
    requests.find((request) => request.id === selectedId) ?? actionable;
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [fileIds, setFileIds] = useState<Record<string, string[]>>({});
  const [fileNames, setFileNames] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"save" | "submit" | string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!selected) return;
    setAnswers(defaultAnswers(selected));
    setFileIds(defaultFileIds(selected));
    setFileNames({});
    setFeedback(null);
  }, [selected?.id, selected?.response?.updatedAt]);

  const missingRequired = useMemo(() => {
    if (!selected) return [];
    return selected.items.filter((item) => {
      if (!item.required) return false;
      if (item.inputType === "FILE") return !fileIds[item.key]?.length;
      return !String(answers[item.key] ?? "").trim();
    });
  }, [answers, fileIds, selected]);

  if (!requests.length) return null;

  async function persist(mode: "save" | "submit") {
    if (!selected) return;
    if (mode === "submit" && missingRequired.length) {
      setFeedback({
        variant: "error",
        message: `Complétez les éléments obligatoires : ${missingRequired.map((item) => item.label).join(", ")}.`,
      });
      return;
    }
    setFeedback(null);
    setBusy(mode);
    try {
      const payload = { answers, fileIds };
      if (mode === "save") await onSaveDraft(selected.id, payload);
      else await onSubmit(selected.id, payload);
      setFeedback({
        variant: "success",
        message:
          mode === "save"
            ? "Votre brouillon a été enregistré. Vous pourrez reprendre plus tard."
            : "Votre réponse a bien été transmise à MonarQue Group.",
      });
    } catch (error) {
      const apiError = error as CandidateApiError;
      setFeedback({
        variant: "error",
        message: apiError?.message ?? "Impossible d’enregistrer votre réponse.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleFile(item: CandidateInformationItem, file: File) {
    if (!selected) return;
    const category = (item.fileCategory || "OTHER") as CandidateFileCategory;
    setFeedback(null);
    setBusy(item.key);
    try {
      const nextRequests = await onUploadFile(
        selected.id,
        item.key,
        file,
        category,
      );
      const next = nextRequests.find((request) => request.id === selected.id);
      const latest = next?.response?.fileIds?.[item.key] ?? [];
      setFileIds((current) => ({ ...current, [item.key]: latest }));
      setFileNames((current) => ({ ...current, [item.key]: file.name }));
      setFeedback({
        variant: "success",
        message: `« ${file.name} » a bien été ajouté.`,
      });
    } catch (error) {
      const apiError = error as CandidateApiError;
      setFeedback({
        variant: "error",
        message: apiError?.message ?? "Le fichier n’a pas pu être ajouté.",
      });
    } finally {
      setBusy(null);
    }
  }

  const isOpen = selected?.status === "OPEN";

  return (
    <section
      aria-labelledby="candidate-information-requests-heading"
      className="rounded-[26px] border border-[#E2E5E1] bg-white p-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Info className="h-5 w-5 text-[#10241C]" aria-hidden="true" />
            <h2
              id="candidate-information-requests-heading"
              className="text-xl font-medium text-[#10241C]"
            >
              Informations complémentaires
            </h2>
          </div>
          <p className="mt-2 text-sm text-[#555F5A] leading-relaxed max-w-2xl">
            Une demande de précision peut être complétée ici, avec les documents
            associés à votre dossier. Les réponses transmises restent rattachées
            à votre candidature.
          </p>
        </div>
        {requests.length > 1 && (
          <select
            value={selected?.id ?? ""}
            onChange={(event) => setSelectedId(event.target.value)}
            className="min-h-[44px] rounded-full border border-[#DCE1DC] bg-[#FBFBF9] px-4 text-sm text-[#10241C]"
            aria-label="Choisir une demande d’informations"
          >
            {requests.map((request) => (
              <option key={request.id} value={request.id}>
                {request.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {selected && (
        <div className="rounded-[20px] bg-[#E8EFEA] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-medium text-[#10241C]">
                  {selected.title}
                </h3>
                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#2B5816]">
                  {statusLabel(selected.status)}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#35443C] leading-relaxed">
                {selected.candidateMessage}
              </p>
            </div>
            {selected.dueAt && (
              <p className="text-xs text-[#555F5A] shrink-0">
                À compléter avant le {dateLabel(selected.dueAt)}
              </p>
            )}
          </div>
          <p className="text-xs text-[#555F5A] leading-relaxed">
            {selected.explanation}
          </p>

          {feedback && (
            <Alert variant={feedback.variant}>{feedback.message}</Alert>
          )}

          <div className="space-y-4">
            {selected.items.map((item) => {
              const value = String(answers[item.key] ?? "");
              const inputId = `information-${selected.id}-${item.key}`;
              if (item.inputType === "FILE") {
                return (
                  <div
                    key={item.key}
                    className="rounded-[16px] border border-white/80 bg-white px-4 py-4"
                  >
                    <div className="flex items-start gap-3">
                      <FileUp
                        className="h-5 w-5 text-[#2B5816] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#10241C]">
                          {item.label}
                          {item.required && (
                            <span className="text-[#D63B1E]"> *</span>
                          )}
                        </p>
                        {item.description && (
                          <p className="mt-1 text-xs text-[#555F5A]">
                            {item.description}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-[#555F5A]">
                          {item.acceptedMimeTypes.length
                            ? item.acceptedMimeTypes.join(", ")
                            : "Formats autorisés selon la demande"}
                          {item.maxSizeBytes
                            ? ` · ${formatBytes(item.maxSizeBytes)} maximum`
                            : ""}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <label
                            htmlFor={inputId}
                            className="inline-flex items-center gap-2 rounded-full bg-[#10241C] px-4 py-2.5 text-xs font-medium text-white cursor-pointer hover:bg-[#1B3A2E]"
                          >
                            <UploadCloud
                              className="h-4 w-4"
                              aria-hidden="true"
                            />{" "}
                            Ajouter un fichier
                          </label>
                          <input
                            id={inputId}
                            type="file"
                            className="sr-only"
                            accept={item.acceptedMimeTypes.join(",")}
                            disabled={!isOpen || busy === item.key}
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (file) void handleFile(item, file);
                              event.currentTarget.value = "";
                            }}
                          />
                          {fileNames[item.key] && (
                            <span className="text-xs text-[#2B5816] flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" />{" "}
                              {fileNames[item.key]}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }
              if (item.inputType === "LONG_TEXT") {
                return (
                  <TextAreaField
                    key={item.key}
                    id={inputId}
                    label={item.label}
                    required={item.required}
                    helperText={item.description ?? undefined}
                    value={value}
                    disabled={!isOpen}
                    onChange={(event) =>
                      setAnswers((current) => ({
                        ...current,
                        [item.key]: event.target.value,
                      }))
                    }
                    rows={4}
                  />
                );
              }
              return (
                <TextField
                  key={item.key}
                  id={inputId}
                  label={item.label}
                  required={item.required}
                  helperText={item.description ?? undefined}
                  type={item.inputType === "URL" ? "url" : "text"}
                  value={value}
                  disabled={!isOpen}
                  onChange={(event) =>
                    setAnswers((current) => ({
                      ...current,
                      [item.key]: event.target.value,
                    }))
                  }
                />
              );
            })}
          </div>

          {isOpen ? (
            <div className="flex flex-wrap justify-end gap-2.5 pt-1">
              <Button
                variant="secondary"
                size="sm"
                loading={busy === "save"}
                onClick={() => void persist("save")}
              >
                Enregistrer le brouillon
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={busy === "submit"}
                rightIcon={<Send className="h-4 w-4" />}
                onClick={() => void persist("submit")}
              >
                Transmettre ma réponse
              </Button>
            </div>
          ) : (
            <p className="text-sm text-[#555F5A]">
              Cette demande n’accepte plus de modification.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
