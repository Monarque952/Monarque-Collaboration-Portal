"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { DOCUMENT_SLOTS, SPONTANEOUS_EXPERTISES } from "@/data/portal-content";
import {
  formatFileSize,
  removeDocument,
  uploadDocument,
} from "@/lib/api/monarque-portal-api";
import {
  ApiError,
  ContributionDomainId,
  DocumentCategory,
  DocumentSlotConfig,
  ProfileType,
  UploadedDocument,
} from "@/types/portal";
import { cn } from "@/lib/utils";
import { trackAnalyticsEvent } from "@/lib/analytics";

export interface FileUploaderProps {
  documents: UploadedDocument[];
  profileType?: ProfileType;
  targetNeedId?: ContributionDomainId | "";
  secondaryNeedId?: ContributionDomainId | "";
  expertiseFamily?: string;
  onChange: (updater: (prev: UploadedDocument[]) => UploadedDocument[]) => void;
  slotErrors?: Partial<Record<DocumentCategory, string>>;
}

interface SlotRowProps {
  slot: DocumentSlotConfig;
  isRecommended: boolean;
  files: UploadedDocument[];
  externalError?: string;
  onAddFiles: (category: DocumentCategory, files: File[]) => void;
  onDeleteFile: (id: string) => void;
}

function DocumentSlotRow({
  slot,
  isRecommended,
  files,
  externalError,
  onAddFiles,
  onDeleteFile,
}: SlotRowProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const readyCount = files.filter((f) => f.status === "ready").length;
  const reachedLimit = readyCount >= slot.maxFiles;
  const errorFile = files.find((f) => f.status === "error");
  const displayError = externalError || errorFile?.errorMessage;

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (reachedLimit) return;
    onAddFiles(slot.category, Array.from(e.dataTransfer.files));
  };

  return (
    <div
      className={cn(
        "border rounded-[22px] p-5 sm:p-6 transition-colors",
        isRecommended && !slot.baseRequired
          ? "bg-[#F3F7F4] border-[#BFCBC2]"
          : "bg-[#FBFBF9] border-[#E2E5E1]",
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-medium text-[#10241C]">
              {slot.title}
            </h3>
            {slot.baseRequired ? (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#10241C] text-[#FBFBF9]">
                Requis
              </span>
            ) : isRecommended ? (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FFF0DD] text-[#8C4D00]">
                Recommandé pour votre domaine
              </span>
            ) : (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#E7ECE8] text-[#555F5A]">
                Facultatif
              </span>
            )}
          </div>
          <p className="text-sm text-[#555F5A] mt-1.5 leading-relaxed max-w-2xl">
            {slot.description}
          </p>
        </div>

        <p className="text-xs font-mono tabular-nums text-[#555F5A] shrink-0 whitespace-nowrap">
          {readyCount} / {slot.maxFiles} · Max {slot.maxSizeMb} Mo
        </p>
      </div>

      <div
        role="button"
        tabIndex={reachedLimit ? -1 : 0}
        aria-disabled={reachedLimit}
        aria-label={`Déposer un fichier pour ${slot.title}`}
        onClick={() => !reachedLimit && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!reachedLimit && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!reachedLimit) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-dashed rounded-[16px] px-4 py-4 sm:px-5 sm:py-5 transition-colors duration-150",
          reachedLimit
            ? "border-[#DCE1DC] bg-[#F2F4F1] cursor-not-allowed opacity-75"
            : isDragging
              ? "border-[#10241C] bg-[#E8EFEA] cursor-copy"
              : "border-[#C5CEC7] bg-white hover:border-[#10241C] hover:bg-[#F7FAF8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10241C]",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept={slot.acceptedExtensions.join(",")}
          multiple={slot.maxFiles > 1}
          disabled={reachedLimit}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            const files = Array.from(e.currentTarget.files ?? []);
            e.currentTarget.value = "";
            if (files.length > 0) onAddFiles(slot.category, files);
          }}
        />

        <div className="flex items-start gap-3.5 min-w-0">
          <span
            className={cn(
              "h-10 w-10 rounded-full inline-flex items-center justify-center shrink-0 transition-colors",
              isDragging
                ? "bg-[#10241C] text-white"
                : "bg-[#E7ECE8] text-[#10241C]",
            )}
          >
            <Upload className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#10241C]">
              {reachedLimit
                ? "Nombre maximal de fichiers atteint"
                : "Glissez-déposez un fichier ou sélectionnez depuis votre appareil"}
            </p>
            <p className="text-xs text-[#555F5A] mt-0.5">
              Formats autorisés :{" "}
              {slot.acceptedExtensions
                .join(", ")
                .toUpperCase()
                .replace(/\./g, "")}
            </p>
          </div>
        </div>

        {!reachedLimit && (
          <span className="inline-flex items-center justify-center min-h-[38px] px-5 py-2 text-xs font-medium bg-[#10241C] text-white rounded-full whitespace-nowrap shrink-0">
            Ajouter un fichier
          </span>
        )}
      </div>

      {displayError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 text-xs font-medium text-[#7D1A09] bg-[#FCEAE6] rounded-[14px] px-4 py-3"
        >
          <AlertCircle
            className="h-4 w-4 shrink-0 mt-0.5 text-[#D63B1E]"
            aria-hidden="true"
          />
          <span>{displayError}</span>
        </div>
      )}

      {files.filter((f) => f.status !== "error").length > 0 && (
        <ul
          className="mt-4 space-y-2.5"
          aria-label={`Fichiers joints pour ${slot.title}`}
        >
          {files
            .filter((f) => f.status !== "error")
            .map((file) => (
              <li
                key={file.id}
                className="flex flex-col gap-2 bg-white border border-[#E2E5E1] rounded-[14px] px-4 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-9 w-9 rounded-full bg-[#E8EFEA] inline-flex items-center justify-center shrink-0">
                      <FileText
                        className="h-4 w-4 text-[#10241C]"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#10241C] truncate">
                        {file.fileName}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#555F5A] mt-0.5">
                        <span className="font-mono tabular-nums">
                          {formatFileSize(file.sizeBytes)}
                        </span>
                        <span aria-hidden="true">·</span>
                        {file.status === "uploading" ? (
                          <span className="inline-flex items-center gap-1 text-[#10241C]">
                            <Loader2
                              className="h-3 w-3 animate-spin"
                              aria-hidden="true"
                            />
                            Téléversement ({file.progress}%)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#2B5816] font-medium">
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-[#4E8A35]"
                              aria-hidden="true"
                            />
                            Prêt pour l’envoi final
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteFile(file.id)}
                    aria-label={`Supprimer ${file.fileName}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[#555F5A] hover:text-[#D63B1E] hover:bg-[#FCEAE6] transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {file.status === "uploading" && (
                  <div className="h-1.5 w-full bg-[#E7ECE8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#10241C] rounded-full transition-all duration-150 ease-out"
                      style={{ width: `${file.progress}%` }}
                    />
                  </div>
                )}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

export function FileUploader({
  documents,
  profileType = "personne",
  targetNeedId,
  secondaryNeedId,
  expertiseFamily,
  onChange,
  slotErrors,
}: FileUploaderProps) {
  const [localErrors, setLocalErrors] = useState<
    Partial<Record<DocumentCategory, string>>
  >({});

  const profileAwareSlots = useMemo(
    () =>
      DOCUMENT_SLOTS.map((slot) => {
        if (slot.category !== "cv") return slot;
        if (profileType === "collectif") {
          return {
            ...slot,
            title: "Présentation du collectif ou parcours du référent",
            description:
              "Présentez le collectif et, si utile, joignez le parcours du référent qui porte cette candidature.",
          };
        }
        if (profileType === "organisation") {
          return {
            ...slot,
            title: "Présentation de l’organisation",
            description:
              "Présentez l’organisation, son activité et les éléments utiles à la compréhension de sa contribution.",
          };
        }
        return slot;
      }),
    [profileType],
  );

  // Trie les catégories pour mettre en avant celles pertinentes pour les domaines choisis.
  const orderedSlots = useMemo(() => {
    const selected = [targetNeedId, secondaryNeedId].filter(
      Boolean,
    ) as ContributionDomainId[];
    const spontaneousExpertise = SPONTANEOUS_EXPERTISES.find(
      (item) => item.id === expertiseFamily,
    );
    return [...profileAwareSlots].sort((a, b) => {
      const score = (slot: DocumentSlotConfig) => {
        if (slot.baseRequired) return 0;
        if (
          slot.recommendedForDomains?.some((d) => selected.includes(d)) ||
          spontaneousExpertise?.recommendedDocs.includes(slot.category)
        )
          return 1;
        return 2;
      };
      return score(a) - score(b);
    });
  }, [targetNeedId, secondaryNeedId, expertiseFamily, profileAwareSlots]);

  const selectedDomains = [targetNeedId, secondaryNeedId].filter(
    Boolean,
  ) as ContributionDomainId[];

  const fileSizeBucket = (sizeBytes: number): string => {
    if (sizeBytes < 1_000_000) return "lt_1mb";
    if (sizeBytes < 5_000_000) return "1_to_5mb";
    if (sizeBytes < 10_000_000) return "5_to_10mb";
    return "gte_10mb";
  };

  const mimeCategory = (mimeType: string): string => {
    if (mimeType === "application/pdf") return "pdf";
    if (mimeType.startsWith("image/")) return "image";
    if (mimeType.includes("word") || mimeType.includes("document")) {
      return "document";
    }
    return "other";
  };

  const handleAddFiles = async (
    category: DocumentCategory,
    selectedFiles: File[],
  ) => {
    if (selectedFiles.length === 0) return;

    const slot = DOCUMENT_SLOTS.find((s) => s.category === category);
    if (!slot) return;

    setLocalErrors((prev) => ({ ...prev, [category]: undefined }));

    const currentReadyCount = documents.filter(
      (d) => d.category === category && d.status !== "error",
    ).length;
    const remainingCapacity = Math.max(0, slot.maxFiles - currentReadyCount);

    const filesToStage = selectedFiles.slice(0, remainingCapacity);
    if (selectedFiles.length > remainingCapacity) {
      setLocalErrors((prev) => ({
        ...prev,
        [category]: `Limite atteinte : ${slot.maxFiles} fichier(s) maximum pour « ${slot.title} ».`,
      }));
    }

    for (const file of filesToStage) {
      const tempId = `temp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const pendingDoc: UploadedDocument = {
        id: tempId,
        category,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
        uploadedAt: "",
        status: "uploading",
        progress: 5,
      };

      onChange((prev) => [...prev, pendingDoc]);
      trackAnalyticsEvent("application_file_upload_started", {
        slot_category: category,
        mime_category: mimeCategory(file.type),
        size_bucket: fileSizeBucket(file.size),
      });

      try {
        const uploaded = await uploadDocument(file, category, (percent) => {
          onChange((prev) =>
            prev.map((item) =>
              item.id === tempId ? { ...item, progress: percent } : item,
            ),
          );
        });

        onChange((prev) =>
          prev.map((item) => (item.id === tempId ? uploaded : item)),
        );
        trackAnalyticsEvent("application_file_upload_succeeded", {
          slot_category: category,
          mime_category: mimeCategory(file.type),
          size_bucket: fileSizeBucket(file.size),
        });
      } catch (err) {
        const apiErr = err as ApiError;
        onChange((prev) => prev.filter((item) => item.id !== tempId));
        setLocalErrors((prev) => ({
          ...prev,
          [category]:
            apiErr?.message ?? "Le fichier sélectionné n’a pas pu être ajouté.",
        }));
        trackAnalyticsEvent("application_file_upload_failed", {
          slot_category: category,
          mime_category: mimeCategory(file.type),
          size_bucket: fileSizeBucket(file.size),
          reason: "request_failed",
        });
      }
    }
  };

  const handleDeleteFile = async (id: string) => {
    const documentToRemove = documents.find((document) => document.id === id);
    await removeDocument(id);
    onChange((prev) => prev.filter((d) => d.id !== id));
    if (documentToRemove) {
      trackAnalyticsEvent("application_file_removed", {
        slot_category: documentToRemove.category,
        mime_category: mimeCategory(documentToRemove.mimeType),
        size_bucket: fileSizeBucket(documentToRemove.sizeBytes),
      });
    }
  };

  return (
    <div className="space-y-4">
      {orderedSlots.map((slot) => {
        const isRecommended = Boolean(
          slot.recommendedForDomains?.some((d) =>
            selectedDomains.includes(d),
          ) ||
          SPONTANEOUS_EXPERTISES.find(
            (item) => item.id === expertiseFamily,
          )?.recommendedDocs.includes(slot.category),
        );
        return (
          <DocumentSlotRow
            key={slot.category}
            slot={slot}
            isRecommended={isRecommended}
            files={documents.filter((d) => d.category === slot.category)}
            externalError={
              localErrors[slot.category] || slotErrors?.[slot.category]
            }
            onAddFiles={handleAddFiles}
            onDeleteFile={handleDeleteFile}
          />
        );
      })}
    </div>
  );
}
