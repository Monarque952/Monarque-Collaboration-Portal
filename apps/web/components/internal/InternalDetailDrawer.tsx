"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  MessageSquarePlus,
  Send,
  X,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/FormControls";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatusTimeline } from "@/components/ui/StatusTimeline";
import {
  formatBytes,
  getDocumentCategoryLabel,
  getDomainLabel,
  getDomainShortLabel,
  getModeLabel,
  getProfileTypeLabel,
  getStatusLabel,
  sanitizeExternalUrl,
} from "@/lib/private-utils";
import {
  InternalApiError,
  InternalApplicationDetail,
  InternalDetailTab,
  InternalEvaluation,
  InternalInformationRequest,
  InternalStatusTransitionOption,
} from "@/types/internal";
import { ApplicationStatus } from "@/types/portal";
import { cn } from "@/lib/utils";

export interface InternalDetailDrawerProps {
  detail: InternalApplicationDetail | null;
  loading: boolean;
  activeTab: InternalDetailTab;
  onTabChange: (tab: InternalDetailTab) => void;
  onClose: () => void;
  onUpdateStatus: (
    status: ApplicationStatus,
    comment: string,
    idempotencyKey: string,
  ) => Promise<void>;
  statusOptions: InternalStatusTransitionOption[];
  onAddPrivateNote: (body: string) => Promise<void>;
  onSendOfficialMessage: (subject: string, body: string) => Promise<void>;
  onCreateEvaluation: (
    title: string,
    formatLabel: string,
    summary: string,
  ) => Promise<void>;
  onUpdateEvaluationStatus: (
    evalId: string,
    status: InternalEvaluation["status"],
  ) => Promise<void>;
  onAddEvaluationObservation: (
    evalId: string,
    notes: string,
    score?: number,
  ) => Promise<void>;
  onCreateInformationRequest: (payload: {
    title: string;
    explanation: string;
    candidateMessage: string;
    dueAt?: string;
    items: Array<{
      key: string;
      label: string;
      inputType: "TEXT" | "LONG_TEXT" | "FILE" | "URL";
      required?: boolean;
      acceptedMimeTypes?: string[];
      fileCategory?: string;
    }>;
  }) => Promise<void>;
  onRemindInformationRequest: (
    requestId: string,
    message?: string,
  ) => Promise<void>;
  onCloseInformationRequest: (
    requestId: string,
    reason: string,
  ) => Promise<void>;
  canApplyFinalDecision: boolean;
}

const TABS: { id: InternalDetailTab; label: string }[] = [
  { id: "apercu", label: "Aperçu" },
  { id: "pieces", label: "Pièces jointes" },
  { id: "evaluations", label: "Évaluations" },
  { id: "messages", label: "Messages officiels" },
  { id: "notes", label: "Notes privées" },
  { id: "informations", label: "Informations" },
];

const evalStatusLabel: Record<InternalEvaluation["status"], string> = {
  planifiee: "Planifiée",
  a_realiser: "À réaliser",
  en_cours: "En cours",
  soumise: "Transmise",
  examinee: "Examinée",
};

export function InternalDetailDrawer({
  detail,
  loading,
  activeTab,
  onTabChange,
  onClose,
  onUpdateStatus,
  statusOptions,
  onAddPrivateNote,
  onSendOfficialMessage,
  onCreateEvaluation,
  onUpdateEvaluationStatus,
  onAddEvaluationObservation,
  onCreateInformationRequest,
  onRemindInformationRequest,
  onCloseInformationRequest,
  canApplyFinalDecision,
}: InternalDetailDrawerProps) {
  const [statusChoice, setStatusChoice] = useState<ApplicationStatus | "">("");
  const [statusComment, setStatusComment] = useState("");
  const [statusIdempotencyKey, setStatusIdempotencyKey] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [noteBody, setNoteBody] = useState("");
  const [isAddingNote, setIsAddingNote] = useState(false);

  const [msgSubject, setMsgSubject] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  const [evalTitle, setEvalTitle] = useState("");
  const [evalFormat, setEvalFormat] = useState("Lien dépôt ou note structurée");
  const [evalSummary, setEvalSummary] = useState("");
  const [isCreatingEval, setIsCreatingEval] = useState(false);
  const [observationNotes, setObservationNotes] = useState("");
  const [observationScore, setObservationScore] = useState("");
  const [isAddingObservation, setIsAddingObservation] = useState(false);

  const [infoTitle, setInfoTitle] = useState("");
  const [infoExplanation, setInfoExplanation] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [infoItemKey, setInfoItemKey] = useState("precision");
  const [infoItemLabel, setInfoItemLabel] = useState("");
  const [infoItemType, setInfoItemType] = useState<
    "TEXT" | "LONG_TEXT" | "FILE" | "URL"
  >("TEXT");
  const [infoItemRequired, setInfoItemRequired] = useState(true);
  const [isCreatingInfo, setIsCreatingInfo] = useState(false);

  const [actionFeedback, setActionFeedback] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);
  const [archiveConfirmed, setArchiveConfirmed] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  useEffect(() => {
    setStatusChoice("");
    setStatusComment("");
    setStatusIdempotencyKey("");
  }, [detail?.id, detail?.status]);

  function createIdempotencyKey(): string {
    return globalThis.crypto?.randomUUID?.() ?? `status-${Date.now()}`;
  }

  async function handleStatusSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!detail || !statusChoice) return;
    const selectedOption = statusOptions.find(
      (option) => option.to === statusChoice,
    );
    if (selectedOption?.requiresReason && !statusComment.trim()) {
      setActionFeedback({
        variant: "error",
        message: "Un motif est obligatoire pour ce changement de statut.",
      });
      return;
    }
    setActionFeedback(null);
    setIsUpdatingStatus(true);
    const idempotencyKey = statusIdempotencyKey || createIdempotencyKey();
    setStatusIdempotencyKey(idempotencyKey);
    try {
      await onUpdateStatus(statusChoice, statusComment, idempotencyKey);
      setStatusComment("");
      setStatusIdempotencyKey("");
      setActionFeedback({
        variant: "success",
        message: `Statut mis à jour vers « ${getStatusLabel(statusChoice)} ».`,
      });
      setStatusChoice("");
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Impossible de modifier le statut.",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleNoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!noteBody.trim()) return;
    setActionFeedback(null);
    setIsAddingNote(true);
    try {
      await onAddPrivateNote(noteBody);
      setNoteBody("");
      setActionFeedback({
        variant: "success",
        message: "Note privée interne ajoutée (non visible côté candidat).",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Impossible d’enregistrer la note privée.",
      });
    } finally {
      setIsAddingNote(false);
    }
  }

  async function handleMessageSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!msgSubject.trim() || !msgBody.trim()) {
      setActionFeedback({
        variant: "error",
        message:
          "Veuillez renseigner l’objet et le contenu du message officiel.",
      });
      return;
    }
    setActionFeedback(null);
    setIsSendingMsg(true);
    try {
      await onSendOfficialMessage(msgSubject, msgBody);
      setMsgSubject("");
      setMsgBody("");
      setActionFeedback({
        variant: "success",
        message: "Message officiel enregistré et transmis au candidat.",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Échec de l’envoi du message officiel.",
      });
    } finally {
      setIsSendingMsg(false);
    }
  }

  async function handleEvalSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!evalTitle.trim()) {
      setActionFeedback({
        variant: "error",
        message: "Indiquez un intitulé pour l’évaluation.",
      });
      return;
    }
    setActionFeedback(null);
    setIsCreatingEval(true);
    try {
      await onCreateEvaluation(evalTitle, evalFormat, evalSummary);
      setEvalTitle("");
      setEvalSummary("");
      setActionFeedback({
        variant: "success",
        message: "Évaluation ajoutée au dossier.",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Impossible de créer cette évaluation.",
      });
    } finally {
      setIsCreatingEval(false);
    }
  }

  async function handleConfirmArchive() {
    if (!archiveConfirmed) return;
    setIsArchiving(true);
    setActionFeedback(null);
    try {
      await onUpdateStatus(
        "archivee",
        "Dossier archivé depuis l’espace interne.",
        createIdempotencyKey(),
      );
      setShowArchiveConfirm(false);
      setArchiveConfirmed(false);
      setActionFeedback({
        variant: "success",
        message: "Le dossier a été classé au statut « Archivée ».",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Impossible d’archiver ce dossier.",
      });
    } finally {
      setIsArchiving(false);
    }
  }

  async function handleObservationSubmit(
    event: React.FormEvent,
    evaluationId: string,
  ) {
    event.preventDefault();
    if (!observationNotes.trim()) return;
    setIsAddingObservation(true);
    setActionFeedback(null);
    try {
      await onAddEvaluationObservation(
        evaluationId,
        observationNotes,
        observationScore ? Number(observationScore) : undefined,
      );
      setObservationNotes("");
      setObservationScore("");
      setActionFeedback({
        variant: "success",
        message: "Observation enregistrée dans l’historique d’évaluation.",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Impossible d’enregistrer l’observation.",
      });
    } finally {
      setIsAddingObservation(false);
    }
  }

  async function handleInformationRequestSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (
      !infoTitle.trim() ||
      !infoExplanation.trim() ||
      !infoMessage.trim() ||
      !infoItemLabel.trim()
    ) {
      setActionFeedback({
        variant: "error",
        message:
          "Renseignez le titre, le contexte, le message candidat et le premier élément demandé.",
      });
      return;
    }
    setIsCreatingInfo(true);
    setActionFeedback(null);
    try {
      await onCreateInformationRequest({
        title: infoTitle.trim(),
        explanation: infoExplanation.trim(),
        candidateMessage: infoMessage.trim(),
        items: [
          {
            key:
              infoItemKey
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9_]+/g, "_") || "precision",
            label: infoItemLabel.trim(),
            inputType: infoItemType,
            required: infoItemRequired,
            acceptedMimeTypes:
              infoItemType === "FILE"
                ? [
                    "application/pdf",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                  ]
                : [],
            fileCategory: infoItemType === "FILE" ? "OTHER" : undefined,
          },
        ],
      });
      setInfoTitle("");
      setInfoExplanation("");
      setInfoMessage("");
      setInfoItemLabel("");
      setActionFeedback({
        variant: "success",
        message:
          "La demande d’informations a été créée et sera disponible dans l’espace candidat.",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Impossible de créer la demande.",
      });
    } finally {
      setIsCreatingInfo(false);
    }
  }

  async function handleRemindInformation(request: InternalInformationRequest) {
    try {
      await onRemindInformationRequest(request.id);
      setActionFeedback({
        variant: "success",
        message: "La relance a été envoyée et journalisée.",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "La relance n’a pas pu être envoyée.",
      });
    }
  }

  async function handleCloseInformation(request: InternalInformationRequest) {
    const reason = globalThis
      .prompt("Motif de clôture", "Demande clôturée depuis l’espace interne.")
      ?.trim();
    if (!reason) return;
    try {
      await onCloseInformationRequest(request.id, reason);
      setActionFeedback({
        variant: "success",
        message: "La demande a été clôturée.",
      });
    } catch (err) {
      const apiErr = err as InternalApiError;
      setActionFeedback({
        variant: "error",
        message: apiErr?.message ?? "Impossible de clôturer la demande.",
      });
    }
  }

  if (loading) {
    return (
      <div className="h-full bg-white p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-[14px] bg-[#E8EFEA] animate-pulse" />
            <div className="space-y-2">
              <div className="h-5 w-36 rounded-full bg-[#E8EFEA] animate-pulse" />
              <div className="h-3.5 w-24 rounded-full bg-[#EFECE2] animate-pulse" />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fiche"
            className="h-9 w-9 rounded-full bg-[#F3F5F2] inline-flex items-center justify-center text-[#10241C] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="h-10 w-full rounded-full bg-[#EFECE2] animate-pulse" />
        <div className="h-52 w-full rounded-[20px] bg-[#E8EFEA]/65 animate-pulse" />
        <div className="h-32 w-full rounded-[20px] bg-[#EFECE2]/65 animate-pulse" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="h-full bg-white p-6 flex flex-col items-center justify-center text-center">
        <div className="h-12 w-12 rounded-full bg-[#E8EFEA] text-[#10241C] inline-flex items-center justify-center mb-3">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-[#10241C]">
          Sélectionnez une candidature
        </p>
        <p className="text-xs text-[#555F5A] mt-1 max-w-xs leading-relaxed">
          Cliquez sur une ligne du tableau pour afficher son parcours, ses
          pièces jointes, ses messages officiels et ses notes privées internes.
        </p>
      </div>
    );
  }

  const safeWebsite = sanitizeExternalUrl(detail.websiteOrLinkedIn);
  const safeProjectLinks = sanitizeExternalUrl(detail.projectLinks);
  const currentRole = canApplyFinalDecision ? "DECISION_MAKER" : "REVIEWER";
  const editableStatuses = statusOptions.filter((option) =>
    option.allowedRoles.includes(currentRole),
  );
  const selectedStatusOption = statusOptions.find(
    (option) => option.to === statusChoice,
  );

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden">
      {/* En-tête fiche */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#EFECE2] shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="h-12 w-12 rounded-[14px] bg-[#DDE9E1] text-[#10241C] font-semibold text-base inline-flex items-center justify-center shrink-0">
              {detail.initials}
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-medium text-[#10241C] leading-tight truncate">
                {detail.fullName}
              </h2>
              <p className="text-xs text-[#555F5A] truncate mt-0.5">
                {getDomainShortLabel(detail.expertiseFamily)}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge status={detail.status} compact />
                <span className="text-[11px] font-mono tabular-nums text-[#555F5A] bg-[#F3F5F2] rounded-full px-2.5 py-1">
                  {detail.reference}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panneau de détail"
            className="h-9 w-9 rounded-full hover:bg-[#E8EFEA] text-[#555F5A] hover:text-[#10241C] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation par onglets (scrollable horizontalement sans déborder) */}
        <div
          role="tablist"
          aria-label="Sections du dossier"
          className="mt-4 -mx-5 sm:-mx-6 px-5 sm:px-6 flex items-center gap-4 overflow-x-auto border-b border-[#EFECE2] -mb-[17px]"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const badge =
              tab.id === "pieces"
                ? detail.attachments.length
                : tab.id === "notes"
                  ? detail.privateNotes.length
                  : tab.id === "messages"
                    ? detail.officialMessages.length
                    : tab.id === "evaluations"
                      ? detail.evaluations.length
                      : null;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  setActionFeedback(null);
                  onTabChange(tab.id);
                }}
                className={cn(
                  "pb-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5",
                  isActive
                    ? "border-[#10241C] text-[#10241C]"
                    : "border-transparent text-[#555F5A] hover:text-[#10241C]",
                )}
              >
                {tab.id === "notes" && (
                  <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>{tab.label}</span>
                {typeof badge === "number" && badge > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-mono tabular-nums leading-none",
                      isActive
                        ? "bg-[#10241C] text-white"
                        : "bg-[#E8EFEA] text-[#35443C]",
                    )}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Corps scrollable */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
        {actionFeedback && (
          <Alert
            variant={actionFeedback.variant}
            onDismiss={() => setActionFeedback(null)}
          >
            {actionFeedback.message}
          </Alert>
        )}

        {detail.privacyRequest && (
          <Alert
            variant="warning"
            title={
              detail.privacyRequest.type === "retrait"
                ? "Demande de retrait déposée"
                : "Demande de suppression déposée"
            }
          >
            Reçue le {detail.privacyRequest.requestedAt}.{" "}
            {detail.privacyRequest.reason}
          </Alert>
        )}

        {activeTab === "apercu" && (
          <>
            {/* Bloc Prochaine action (fidèle à la maquette ambre/sable) */}
            <div className="rounded-[20px] bg-[#FFF8E6] border border-[#F2E2B6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Calendar
                  className="h-4.5 w-4.5 text-[#8C4D00] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8C4D00]">
                    Prochaine action
                  </p>
                  <p className="text-sm font-medium text-[#10241C] mt-0.5">
                    {detail.nextAction.label}
                  </p>
                  <p className="text-xs text-[#555F5A] mt-0.5 leading-relaxed">
                    {detail.nextAction.detail}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onTabChange(detail.nextAction.targetTab)}
                className="rounded-full bg-[#FF8D00] hover:bg-[#E67E00] text-[#10241C] font-semibold text-xs px-4 py-2.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer self-start sm:self-center"
              >
                {detail.nextAction.ctaLabel}
              </button>
            </div>

            {/* Parcours */}
            <section className="rounded-[20px] border border-[#E2E5E1] p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-[#10241C] mb-4">
                Parcours
              </h3>
              <StatusTimeline steps={detail.timeline} />
            </section>

            {/* Résumé de la proposition */}
            <section className="rounded-[20px] border border-[#E2E5E1] p-4 sm:p-5 space-y-3 text-sm">
              <h3 className="text-sm font-semibold text-[#10241C]">
                Proposition & contexte
              </h3>
              <p className="font-medium text-[#10241C] leading-snug">
                {detail.proposalTitle}
              </p>
              <p className="text-xs text-[#555F5A] leading-relaxed">
                {detail.presentation}
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#EFECE2] text-xs">
                <div>
                  <dt className="text-[#555F5A]">E-mail</dt>
                  <dd className="font-medium text-[#10241C] break-all">
                    {detail.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Téléphone</dt>
                  <dd className="font-mono tabular-nums text-[#10241C]">
                    {detail.phone || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Mode / ville</dt>
                  <dd className="font-medium text-[#10241C]">
                    {getModeLabel(detail.collaborationMode)}
                    {detail.city ? ` · ${detail.city}` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Disponibilité</dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.availabilityWindow}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[#555F5A]">
                    Orientation de la candidature
                  </dt>
                  <dd className="font-medium text-[#10241C]">
                    {getDomainLabel(detail.expertiseFamily)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Âge déclaré</dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.ageDeclared ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Niveau déclaré</dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.declaredLevel || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Langues de travail</dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.workLanguages || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Type de profil</dt>
                  <dd className="font-medium text-[#10241C]">
                    {getProfileTypeLabel(detail.profileType)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Fonction actuelle</dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.currentRole || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Canal de contact</dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.preferredCommunication || "—"}
                    {detail.telegramHandle ? ` · ${detail.telegramHandle}` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">Organisation</dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.organization || "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[#555F5A]">
                    Précisions sur l’orientation
                  </dt>
                  <dd className="font-medium text-[#10241C] whitespace-pre-wrap">
                    {detail.expertiseDetails || "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[#555F5A]">
                    Précisions sur la disponibilité
                  </dt>
                  <dd className="font-medium text-[#10241C] whitespace-pre-wrap">
                    {detail.availabilityDetails || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555F5A]">
                    Rôle / fonction du représentant
                  </dt>
                  <dd className="font-medium text-[#10241C]">
                    {detail.representativeRole || "—"}
                  </dd>
                </div>
              </dl>
              <div className="grid grid-cols-1 gap-2.5 pt-2 border-t border-[#EFECE2] text-xs">
                <div>
                  <p className="text-[#555F5A]">Déclaration d’usage de l’IA</p>
                  <p className="text-[#10241C] whitespace-pre-line mt-0.5">
                    {detail.aiUseDeclaration || "Aucune déclaration fournie."}
                  </p>
                </div>
                <div>
                  <p className="text-[#555F5A]">Consentements</p>
                  <p className="text-[#10241C] mt-0.5">
                    {detail.consents.length === 0
                      ? "Aucun consentement détaillé."
                      : detail.consents
                          .map(
                            (consent) =>
                              `${consent.kind} · ${consent.version} · ${consent.acceptedAt}`,
                          )
                          .join("\n")}
                  </p>
                </div>
              </div>
              {(safeWebsite || safeProjectLinks) && (
                <div className="flex flex-wrap gap-3 pt-2 border-t border-[#EFECE2] text-xs">
                  {safeWebsite && (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#10241C] underline underline-offset-4"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      <span>Profil / site</span>
                    </a>
                  )}
                  {safeProjectLinks && (
                    <a
                      href={safeProjectLinks}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#10241C] underline underline-offset-4"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      <span>Liens de projets</span>
                    </a>
                  )}
                </div>
              )}
            </section>

            {/* Mise à jour du statut officiel */}
            <form
              onSubmit={handleStatusSubmit}
              className="rounded-[20px] bg-[#FBFBF9] border border-[#E2E5E1] p-4 sm:p-5 space-y-3"
            >
              <h3 className="text-sm font-semibold text-[#10241C]">
                Mettre à jour le statut officiel
              </h3>
              <SelectField
                id="internal-status-select"
                label="Nouveau statut"
                required
                value={statusChoice}
                onChange={(e) => {
                  setStatusChoice(e.target.value as ApplicationStatus);
                  setStatusIdempotencyKey("");
                }}
                placeholder="Choisir un statut officiel"
                options={editableStatuses.map((option) => ({
                  value: option.to,
                  label: option.label,
                }))}
              />
              {selectedStatusOption?.requiresHumanDecision && (
                <p className="text-[11px] text-[#8C4D00]">
                  Cette décision finale doit être confirmée par un décideur
                  humain et sera historisée.
                </p>
              )}
              {selectedStatusOption?.requiresReason && (
                <p className="text-[11px] text-[#8C4D00]">
                  Un motif non vide est obligatoire pour ce statut.
                </p>
              )}
              {!canApplyFinalDecision && statusOptions.length === 0 && (
                <p className="text-[11px] text-[#8C4D00]">
                  Les transitions disponibles sont en cours de chargement.
                </p>
              )}
              <TextAreaField
                id="internal-status-comment"
                label="Commentaire de traçabilité interne"
                rows={2}
                required={Boolean(selectedStatusOption?.requiresReason)}
                value={statusComment}
                onChange={(e) => setStatusComment(e.target.value)}
                placeholder="Précisez la raison du changement de statut."
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {canApplyFinalDecision && (
                  <button
                    type="button"
                    onClick={() => {
                      setArchiveConfirmed(false);
                      setShowArchiveConfirm(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9B230E] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Archiver ce dossier</span>
                  </button>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={isUpdatingStatus}
                  disabled={!statusChoice}
                >
                  Appliquer le statut
                </Button>
              </div>
            </form>

            {/* Historique des statuts */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#555F5A]">
                Historique des statuts
              </h3>
              <ul className="space-y-2">
                {detail.statusHistory.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-[14px] border border-[#EFECE2] bg-white px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#10241C]">
                        {getStatusLabel(entry.status)}
                      </span>
                      <span className="font-mono tabular-nums text-[#555F5A]">
                        {entry.changedAt}
                      </span>
                    </div>
                    <p className="text-[#555F5A] mt-0.5">{entry.comment}</p>
                    <p className="text-[11px] text-[#7C8680] mt-0.5">
                      Par {entry.changedByLabel}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        {activeTab === "pieces" && (
          <div className="space-y-3">
            <p className="text-xs text-[#555F5A]">
              {detail.attachments.length} pièce(s) rattachée(s) à ce dossier.
            </p>
            {detail.attachments.length === 0 ? (
              <p className="rounded-[18px] border border-[#EFECE2] bg-[#FBFBF9] p-5 text-sm text-[#555F5A]">
                Aucune pièce jointe déposée pour cette candidature.
              </p>
            ) : (
              detail.attachments.map((att) => {
                const safeUrl = sanitizeExternalUrl(att.downloadUrl);
                return (
                  <div
                    key={att.id}
                    className="rounded-[18px] border border-[#E2E5E1] bg-white p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="h-9 w-9 rounded-[12px] bg-[#E8EFEA] text-[#10241C] inline-flex items-center justify-center shrink-0">
                        <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#10241C] truncate">
                          {att.fileName}
                        </p>
                        <p className="text-xs text-[#555F5A]">
                          {getDocumentCategoryLabel(att.category)}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-[#7C8680] mt-0.5">
                          {formatBytes(att.sizeBytes)} · {att.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1",
                          att.storageStatus === "disponible" &&
                            "bg-[#E6F3DF] text-[#2B5816]",
                          att.storageStatus === "synchronisation" &&
                            "bg-[#FFF8D6] text-[#7B6000]",
                          att.storageStatus === "erreur_sync" &&
                            "bg-[#FCEAE6] text-[#9B230E]",
                        )}
                      >
                        {att.storageStatus === "disponible" && (
                          <CheckCircle2
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        )}
                        {att.storageStatus === "erreur_sync" && (
                          <AlertTriangle
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        )}
                        <span>
                          {att.storageStatus === "disponible"
                            ? "Disponible"
                            : att.storageStatus === "synchronisation"
                              ? "En sync."
                              : "Erreur sync."}
                        </span>
                      </span>
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-[#10241C] underline underline-offset-4"
                        >
                          Ouvrir
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === "evaluations" && (
          <div className="space-y-5">
            {detail.evaluations.length === 0 ? (
              <p className="rounded-[18px] border border-[#EFECE2] bg-[#FBFBF9] p-4 text-sm text-[#555F5A]">
                Aucune évaluation n’a encore été attribuée à ce dossier.
              </p>
            ) : (
              <div className="space-y-3">
                {detail.evaluations.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-[18px] border border-[#E2E5E1] bg-white p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#10241C]">
                          {ev.title}
                        </p>
                        <p className="text-xs text-[#555F5A] mt-0.5">
                          {ev.formatLabel} · Attribuée le {ev.assignedDate}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#E8EFEA] text-[#10241C] px-2.5 py-0.5 text-[11px] font-medium shrink-0">
                        {evalStatusLabel[ev.status]}
                      </span>
                    </div>
                    {ev.summary && (
                      <p className="text-xs text-[#555F5A]">{ev.summary}</p>
                    )}
                    {ev.submittedLink &&
                      sanitizeExternalUrl(ev.submittedLink) && (
                        <a
                          href={sanitizeExternalUrl(ev.submittedLink) ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#10241C] underline underline-offset-4"
                        >
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Consulter le rendu transmis</span>
                        </a>
                      )}
                    {ev.submittedAt && (
                      <p className="text-[11px] text-[#7C8680]">
                        Rendu transmis le {ev.submittedAt}
                      </p>
                    )}
                    {ev.observations.length > 0 && (
                      <div className="rounded-[14px] bg-[#FBFBF9] border border-[#EFECE2] p-3 space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#555F5A]">
                          Observations internes
                        </p>
                        {ev.observations.map((observation) => (
                          <div key={observation.id} className="text-xs">
                            <p className="text-[#10241C] whitespace-pre-line">
                              {observation.notes}
                            </p>
                            <p className="text-[11px] text-[#7C8680] mt-0.5">
                              {observation.author} · {observation.createdAt}
                              {typeof observation.score === "number"
                                ? ` · ${observation.score}/100`
                                : ""}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {(
                        [
                          "en_cours",
                          "examinee",
                        ] as InternalEvaluation["status"][]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            void onUpdateEvaluationStatus(ev.id, st)
                          }
                          disabled={ev.status === st}
                          className="rounded-full border border-[#CCD2CC] bg-white hover:bg-[#E8EFEA] px-3 py-1 text-[11px] font-medium text-[#10241C] disabled:opacity-45 cursor-pointer"
                        >
                          Marquer « {evalStatusLabel[st]} »
                        </button>
                      ))}
                    </div>
                    <form
                      onSubmit={(event) =>
                        void handleObservationSubmit(event, ev.id)
                      }
                      className="rounded-[14px] border border-[#E2E5E1] bg-[#FBFBF9] p-3 space-y-2"
                    >
                      <TextAreaField
                        id={`evaluation-observation-${ev.id}`}
                        label="Ajouter une observation"
                        rows={2}
                        value={observationNotes}
                        onChange={(event) =>
                          setObservationNotes(event.target.value)
                        }
                        placeholder="Analyse du rendu, points forts, réserves…"
                      />
                      <div className="flex flex-wrap items-end gap-2">
                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor={`evaluation-score-${ev.id}`}
                            className="text-xs font-medium text-[#10241C]"
                          >
                            Score / 100
                          </label>
                          <input
                            id={`evaluation-score-${ev.id}`}
                            type="number"
                            min="0"
                            max="100"
                            value={observationScore}
                            onChange={(event) =>
                              setObservationScore(event.target.value)
                            }
                            className="h-9 w-24 rounded-[10px] border border-[#DCE1DC] bg-white px-2 text-xs"
                          />
                        </div>
                        <Button
                          type="submit"
                          variant="secondary"
                          size="sm"
                          loading={isAddingObservation}
                          disabled={!observationNotes.trim()}
                        >
                          Enregistrer l’observation
                        </Button>
                      </div>
                    </form>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleEvalSubmit}
              className="rounded-[20px] bg-[#FBFBF9] border border-[#E2E5E1] p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[#10241C]">
                <ClipboardCheck
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>Proposer une nouvelle évaluation</span>
              </div>
              <TextField
                id="new-eval-title"
                label="Intitulé"
                required
                value={evalTitle}
                onChange={(e) => setEvalTitle(e.target.value)}
                placeholder="Ex. Étude pratique adaptée au domaine"
              />
              <TextField
                id="new-eval-format"
                label="Format attendu"
                value={evalFormat}
                onChange={(e) => setEvalFormat(e.target.value)}
              />
              <TextAreaField
                id="new-eval-summary"
                label="Consigne synthétique"
                rows={2}
                value={evalSummary}
                onChange={(e) => setEvalSummary(e.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={isCreatingEval}
              >
                Ajouter l’évaluation
              </Button>
            </form>
          </div>
        )}

        {activeTab === "messages" && (
          <div className="space-y-5">
            <div className="rounded-[14px] bg-[#E8EFEA] px-3.5 py-2.5 text-xs text-[#2B5816] flex items-start gap-2">
              <Mail className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Les messages officiels sont visibles par le candidat dans son
                espace privé.
              </span>
            </div>

            <form
              onSubmit={handleMessageSubmit}
              className="rounded-[20px] border border-[#E2E5E1] bg-white p-4 space-y-3"
            >
              <TextField
                id="official-msg-subject"
                label="Objet du message officiel"
                required
                value={msgSubject}
                onChange={(e) => setMsgSubject(e.target.value)}
                placeholder="Ex. Suite de l’étude de votre candidature"
              />
              <TextAreaField
                id="official-msg-body"
                label="Contenu"
                required
                rows={3}
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Rédigez une communication claire, factuelle et institutionnelle."
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={isSendingMsg}
                leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Envoyer le message officiel
              </Button>
            </form>

            <div className="space-y-2.5">
              {detail.officialMessages.length === 0 ? (
                <p className="text-xs text-[#555F5A]">
                  Aucun message officiel envoyé pour le moment.
                </p>
              ) : (
                detail.officialMessages.map((msg) => (
                  <article
                    key={msg.id}
                    className="rounded-[16px] border border-[#EFECE2] bg-[#FBFBF9] p-4 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-medium text-[#10241C]">
                        {msg.subject}
                      </h4>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-[11px] font-mono tabular-nums text-[#555F5A]">
                          {msg.sentAt}
                        </span>
                        <span
                          className={`text-[10px] font-medium ${
                            msg.deliveryStatus === "echec"
                              ? "text-[#B42318]"
                              : msg.deliveryStatus === "en_attente"
                                ? "text-[#9A6700]"
                                : "text-[#2B5816]"
                          }`}
                        >
                          {msg.deliveryStatus === "echec"
                            ? "Échec d’envoi"
                            : msg.deliveryStatus === "en_attente"
                              ? "En attente"
                              : "Envoyé"}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#35443C] leading-relaxed whitespace-pre-line">
                      {msg.body}
                    </p>
                    <p className="text-[11px] text-[#7C8680]">
                      Envoyé par {msg.sentByLabel}
                    </p>
                    {msg.deliveryError ? (
                      <p className="text-[11px] text-[#B42318]">
                        Détail technique : {msg.deliveryError}
                      </p>
                    ) : null}
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "informations" && (
          <div className="space-y-5">
            <div className="rounded-[20px] bg-[#E8EFEA] p-4">
              <h3 className="text-base font-medium text-[#10241C]">
                Demander une information complémentaire
              </h3>
              <p className="mt-1 text-xs text-[#555F5A]">
                La demande est versionnée, auditée et exposée uniquement dans
                l’espace sécurisé du candidat.
              </p>
            </div>
            <form
              onSubmit={handleInformationRequestSubmit}
              className="rounded-[20px] border border-[#E2E5E1] bg-white p-4 space-y-3"
            >
              <TextField
                id="information-request-title"
                label="Titre de la demande"
                required
                value={infoTitle}
                onChange={(event) => setInfoTitle(event.target.value)}
                placeholder="Ex. Préciser votre expérience récente"
              />
              <TextAreaField
                id="information-request-explanation"
                label="Contexte pour l’équipe"
                required
                rows={2}
                value={infoExplanation}
                onChange={(event) => setInfoExplanation(event.target.value)}
                placeholder="Ce que l’équipe doit vérifier…"
              />
              <TextAreaField
                id="information-request-message"
                label="Message visible par le candidat"
                required
                rows={2}
                value={infoMessage}
                onChange={(event) => setInfoMessage(event.target.value)}
                placeholder="Bonjour, merci de nous préciser…"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField
                  id="information-item-key"
                  label="Clé technique"
                  required
                  value={infoItemKey}
                  onChange={(event) => setInfoItemKey(event.target.value)}
                  helperText="Ex. experience_recent"
                />
                <TextField
                  id="information-item-label"
                  label="Élément demandé"
                  required
                  value={infoItemLabel}
                  onChange={(event) => setInfoItemLabel(event.target.value)}
                  placeholder="Décrivez l’élément attendu"
                />
              </div>
              <SelectField
                id="information-item-type"
                label="Type de réponse"
                value={infoItemType}
                onChange={(event) =>
                  setInfoItemType(event.target.value as typeof infoItemType)
                }
                options={[
                  { value: "TEXT", label: "Réponse courte" },
                  { value: "LONG_TEXT", label: "Réponse détaillée" },
                  { value: "URL", label: "Lien" },
                  { value: "FILE", label: "Fichier" },
                ]}
              />
              <CheckboxField
                id="information-item-required"
                label="Élément obligatoire"
                checked={infoItemRequired}
                onChange={setInfoItemRequired}
              />
              <Button
                type="submit"
                size="sm"
                loading={isCreatingInfo}
                leftIcon={<Send className="h-3.5 w-3.5" />}
              >
                Créer la demande
              </Button>
            </form>
            <div className="space-y-3">
              {(detail.informationRequests ?? []).length === 0 ? (
                <p className="text-xs text-[#555F5A]">
                  Aucune demande complémentaire pour ce dossier.
                </p>
              ) : (
                (detail.informationRequests ?? []).map((request) => (
                  <article
                    key={request.id}
                    className="rounded-[20px] border border-[#E2E5E1] bg-white p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-medium text-[#10241C]">
                            {request.title}
                          </h4>
                          <span className="rounded-full bg-[#E8EFEA] px-2 py-1 text-[11px] font-medium text-[#2B5816]">
                            {request.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#555F5A]">
                          {request.candidateMessage}
                        </p>
                      </div>
                      {request.dueAt && (
                        <span className="text-[11px] text-[#555F5A]">
                          Échéance :{" "}
                          {new Date(request.dueAt).toLocaleDateString("fr-FR")}
                        </span>
                      )}
                    </div>
                    <ul className="space-y-1 text-xs text-[#35443C]">
                      {request.items.map((item) => (
                        <li key={item.key}>
                          • {item.label}
                          {item.required ? " (obligatoire)" : ""}
                        </li>
                      ))}
                    </ul>
                    {request.response && (
                      <p className="text-xs text-[#2B5816]">
                        Réponse :{" "}
                        {request.response.status === "SUBMITTED"
                          ? "transmise"
                          : "brouillon"}{" "}
                        · révision {request.response.revision}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleRemindInformation(request)}
                        disabled={
                          request.status === "CLOSED" ||
                          request.status === "EXPIRED"
                        }
                      >
                        Relancer
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void handleCloseInformation(request)}
                        disabled={request.status === "CLOSED"}
                      >
                        Clôturer
                      </Button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "notes" && (
          <div className="space-y-5">
            <div className="rounded-[14px] bg-[#FCEAE6] border border-[#F3CBC3] px-3.5 py-2.5 text-xs text-[#7D1A09] flex items-start gap-2">
              <Lock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Strictement interne :</strong> ces notes privées ne sont
                jamais exposées dans le suivi public ni dans l’espace candidat.
              </span>
            </div>

            <form
              onSubmit={handleNoteSubmit}
              className="rounded-[20px] border border-[#E2E5E1] bg-white p-4 space-y-3"
            >
              <TextAreaField
                id="private-note-body"
                label="Ajouter une note privée interne"
                required
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Observation opérationnelle, point de vigilance à aborder lors d’un échange…"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={isAddingNote}
                leftIcon={
                  <MessageSquarePlus
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                }
              >
                Enregistrer la note privée
              </Button>
            </form>

            <div className="space-y-2.5">
              {detail.privateNotes.length === 0 ? (
                <p className="text-xs text-[#555F5A]">
                  Aucune note interne enregistrée pour ce dossier.
                </p>
              ) : (
                detail.privateNotes.map((note) => (
                  <article
                    key={note.id}
                    className="rounded-[16px] bg-[#EFECE2]/70 border border-[#DFDCD0] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#555F5A]">
                      <span className="font-medium text-[#10241C]">
                        {note.authorLabel}
                      </span>
                      <span className="font-mono tabular-nums">
                        {note.createdAt}
                      </span>
                    </div>
                    <p className="text-xs text-[#10241C] leading-relaxed whitespace-pre-line">
                      {note.body}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation destructive d'archivage */}
      <Modal
        open={showArchiveConfirm}
        onClose={() => setShowArchiveConfirm(false)}
        title="Archiver ce dossier"
        subtitle={`Référence ${detail.reference} — ${detail.fullName}`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowArchiveConfirm(false)}
            >
              Annuler
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={isArchiving}
              disabled={!archiveConfirmed}
              onClick={() => void handleConfirmArchive()}
            >
              Confirmer l’archivage
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Alert variant="warning" title="Action de classement">
            Le dossier passera au statut « Archivée ». Son historique restera
            consultable par les membres habilités.
          </Alert>
          <CheckboxField
            id="confirm-archive-check"
            checked={archiveConfirmed}
            onChange={setArchiveConfirmed}
            label="Je confirme vouloir archiver cette candidature."
          />
        </div>
      </Modal>
    </div>
  );
}
