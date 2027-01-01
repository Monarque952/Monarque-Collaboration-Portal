"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Headphones,
  Mail,
  Paperclip,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { CandidateInformationRequests } from "@/components/candidate/CandidateInformationRequests";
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
  AVAILABILITY_OPTIONS,
  BRAND_CONTACT,
  COLLABORATION_MODES,
} from "@/data/portal-content";
import {
  formatBytes,
  getDomainLabel,
  getModeLabel,
  getProfileTypeLabel,
  sanitizeExternalUrl,
} from "@/lib/private-utils";
import {
  CandidateApiError,
  CandidateDossier,
  CandidateEditableProfile,
  CandidateEvaluation,
  CandidateInformationRequest,
  CandidateOfficialMessage,
} from "@/types/candidate";
import { CollaborationMode } from "@/types/portal";

export interface CandidateDashboardViewProps {
  dossier: CandidateDossier;
  onUpdateProfile: (profile: CandidateEditableProfile) => Promise<void>;
  onMarkMessageRead: (messageId: string) => Promise<void>;
  onSubmitEvaluation: (
    evaluationId: string,
    payload: { link: string; note: string },
  ) => Promise<void>;
  onPrivacyRequest: (
    type: "retrait" | "suppression",
    reason: string,
  ) => Promise<void>;
  onRevokeContactConsent: () => Promise<void>;
  onSaveInformationDraft: (
    requestId: string,
    payload: {
      answers: Record<string, unknown>;
      fileIds?: Record<string, string[]>;
    },
  ) => Promise<void>;
  onSubmitInformationResponse: (
    requestId: string,
    payload: {
      answers: Record<string, unknown>;
      fileIds?: Record<string, string[]>;
    },
  ) => Promise<void>;
  onUploadInformationFile: (
    requestId: string,
    itemKey: string,
    file: File,
    category: import("@/src/lib/api/contracts").CandidateFileCategory,
  ) => Promise<CandidateInformationRequest[]>;
}

const evaluationStatusMeta: Record<
  CandidateEvaluation["status"],
  { label: string; className: string }
> = {
  a_realiser: { label: "À réaliser", className: "bg-[#FFF0DD] text-[#8C4D00]" },
  en_cours: { label: "En cours", className: "bg-[#FFF8D6] text-[#7B6000]" },
  soumise: { label: "Transmise", className: "bg-[#E6F3DF] text-[#2B5816]" },
  examinee: { label: "Examinée", className: "bg-[#E8EFEA] text-[#10241C]" },
};

export function CandidateDashboardView({
  dossier,
  onUpdateProfile,
  onMarkMessageRead,
  onSubmitEvaluation,
  onPrivacyRequest,
  onRevokeContactConsent,
  onSaveInformationDraft,
  onSubmitInformationResponse,
  onUploadInformationFile,
}: CandidateDashboardViewProps) {
  const [feedback, setFeedback] = useState<{
    variant: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editDraft, setEditDraft] = useState<CandidateEditableProfile>(
    dossier.editableProfile,
  );
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [selectedMessage, setSelectedMessage] =
    useState<CandidateOfficialMessage | null>(null);
  const [showAllMessagesModal, setShowAllMessagesModal] = useState(false);

  const [activeEvaluation, setActiveEvaluation] =
    useState<CandidateEvaluation | null>(null);
  const [evalLink, setEvalLink] = useState("");
  const [evalNote, setEvalNote] = useState("");
  const [evalError, setEvalError] = useState<string | null>(null);
  const [isSubmittingEval, setIsSubmittingEval] = useState(false);

  const [privacyModalType, setPrivacyModalType] = useState<
    "retrait" | "suppression" | null
  >(null);
  const [privacyReason, setPrivacyReason] = useState("");
  const [privacyConfirmed, setPrivacyConfirmed] = useState(false);
  const [privacyError, setPrivacyError] = useState<string | null>(null);
  const [isSubmittingPrivacy, setIsSubmittingPrivacy] = useState(false);
  const [isRevokingContactConsent, setIsRevokingContactConsent] =
    useState(false);

  const unreadCount = dossier.officialMessages.filter((m) => !m.read).length;
  const primaryEvaluation = dossier.evaluations[0] ?? null;
  const safeWebsiteUrl = sanitizeExternalUrl(
    dossier.editableProfile.websiteOrLinkedIn,
  );
  const safeProjectsUrl = sanitizeExternalUrl(
    dossier.editableProfile.projectLinks,
  );

  function openEditModal() {
    setEditDraft(dossier.editableProfile);
    setEditError(null);
    setShowEditModal(true);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setEditError(null);
    setIsSavingProfile(true);
    try {
      await onUpdateProfile(editDraft);
      setShowEditModal(false);
      setFeedback({
        variant: "success",
        message: "Vos informations modifiables ont bien été enregistrées.",
      });
    } catch (err) {
      const apiErr = err as CandidateApiError;
      setEditError(
        apiErr?.message ?? "La mise à jour a échoué. Veuillez réessayer.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleOpenMessage(msg: CandidateOfficialMessage) {
    setSelectedMessage(msg);
    if (!msg.read) {
      try {
        await onMarkMessageRead(msg.id);
      } catch {
        // Non bloquant pour la lecture
      }
    }
  }

  function openEvaluationModal(ev: CandidateEvaluation) {
    setActiveEvaluation(ev);
    setEvalLink(ev.submittedLink ?? "");
    setEvalNote(ev.submittedNote ?? "");
    setEvalError(null);
  }

  async function handleSubmitEval(e: React.FormEvent) {
    e.preventDefault();
    if (!activeEvaluation) return;
    setEvalError(null);
    setIsSubmittingEval(true);
    try {
      await onSubmitEvaluation(activeEvaluation.id, {
        link: evalLink,
        note: evalNote,
      });
      setActiveEvaluation(null);
      setFeedback({
        variant: "success",
        message:
          "Votre évaluation a bien été transmise à l’équipe MonarQue Group.",
      });
    } catch (err) {
      const apiErr = err as CandidateApiError;
      setEvalError(apiErr?.message ?? "Impossible d’enregistrer votre rendu.");
    } finally {
      setIsSubmittingEval(false);
    }
  }

  function openPrivacyModal(type: "retrait" | "suppression") {
    setPrivacyModalType(type);
    setPrivacyReason("");
    setPrivacyConfirmed(false);
    setPrivacyError(null);
  }

  async function handleConfirmPrivacyRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!privacyModalType) return;
    if (!privacyConfirmed) {
      setPrivacyError(
        "Veuillez cocher la confirmation avant d’envoyer cette demande.",
      );
      return;
    }
    setPrivacyError(null);
    setIsSubmittingPrivacy(true);
    try {
      await onPrivacyRequest(privacyModalType, privacyReason);
      const label =
        privacyModalType === "retrait"
          ? "demande de retrait"
          : "demande de suppression";
      setPrivacyModalType(null);
      setFeedback({
        variant: "success",
        message: `Votre ${label} a bien été enregistrée.`,
      });
    } catch (err) {
      const apiErr = err as CandidateApiError;
      setPrivacyError(
        apiErr?.message ?? "Impossible d’enregistrer votre demande.",
      );
    } finally {
      setIsSubmittingPrivacy(false);
    }
  }

  async function handleRevokeContactConsent() {
    setIsRevokingContactConsent(true);
    try {
      await onRevokeContactConsent();
      setFeedback({
        variant: "success",
        message:
          "Votre autorisation de recontact a été retirée. Cette action ne supprime pas votre candidature en cours.",
      });
    } catch (error) {
      setFeedback({
        variant: "error",
        message:
          error instanceof Error
            ? error.message
            : "Impossible de retirer l’autorisation de recontact.",
      });
    } finally {
      setIsRevokingContactConsent(false);
    }
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      {/* Bandeau de bienvenue */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-5"
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <span
            className="w-1 h-12 sm:h-14 rounded-full bg-[#FF8D00] shrink-0 mt-1"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl font-medium text-[#10241C] tracking-tight leading-tight">
              Bienvenue dans votre espace candidat
            </h1>
            <p className="mt-1.5 text-sm sm:text-[15px] text-[#555F5A] leading-relaxed max-w-2xl">
              Suivez l’avancement de votre candidature, vos prochaines étapes et
              vos messages officiels de MonarQue Group, en toute transparence.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
          onClick={openEditModal}
          className="self-start md:self-center"
        >
          Modifier mes informations
        </Button>
      </motion.div>

      {feedback && (
        <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {dossier.pendingPrivacyRequest && (
        <Alert
          variant="warning"
          title={
            dossier.pendingPrivacyRequest.type === "retrait"
              ? "Demande de retrait enregistrée"
              : "Demande de suppression enregistrée"
          }
        >
          Reçue le{" "}
          <span className="font-mono tabular-nums">
            {dossier.pendingPrivacyRequest.requestedAt}
          </span>
          .
          {dossier.pendingPrivacyRequest.reason
            ? ` Motif indiqué : ${dossier.pendingPrivacyRequest.reason}`
            : " Notre équipe traite votre demande conformément à la politique de confidentialité."}
        </Alert>
      )}

      {/* Grille principale fidèle à la maquette */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Colonne gauche : Mon parcours de candidature */}
        <section
          aria-labelledby="candidate-timeline-heading"
          className="lg:col-span-4 rounded-[26px] border border-[#E2E5E1] bg-white p-6"
        >
          <h2
            id="candidate-timeline-heading"
            className="text-xl font-medium text-[#10241C] tracking-tight mb-6"
          >
            Mon parcours de candidature
          </h2>
          <StatusTimeline steps={dossier.timeline} />
          <div className="mt-6 pt-5 border-t border-[#EFECE2] space-y-2 text-xs text-[#555F5A]">
            <div className="flex items-center justify-between gap-2">
              <span>Profil candidat</span>
              <span className="font-medium text-[#10241C]">
                {getProfileTypeLabel(dossier.profileType)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Domaine principal</span>
              <span className="font-medium text-[#10241C] text-right">
                {getDomainLabel(
                  dossier.expertiseFamily ?? dossier.primaryDomain,
                )}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Mode souhaité</span>
              <span className="font-medium text-[#10241C]">
                {getModeLabel(dossier.editableProfile.collaborationMode)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Dernière mise à jour</span>
              <span className="font-mono tabular-nums text-[#10241C]">
                {dossier.lastUpdatedAt}
              </span>
            </div>
          </div>
        </section>

        {/* Colonne droite : statut + cartes fonctionnelles */}
        <div className="lg:col-span-8 space-y-5">
          {/* Carte sauge : Référence + Statut + Prochaines étapes */}
          <section
            aria-label="Synthèse du dossier et prochaines étapes"
            className="rounded-[26px] bg-[#E8EFEA] p-6 sm:p-7"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#10241C] border border-[#DCE1DC]/80">
                  <FileText
                    className="h-4 w-4 text-[#2B5816] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Référence</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {dossier.reference}
                  </span>
                </div>

                <div className="space-y-2">
                  <StatusBadge status={dossier.status} />
                  <h2 className="text-2xl font-medium text-[#10241C] tracking-tight pt-1">
                    {dossier.statusHeadline}
                  </h2>
                  <p className="text-sm text-[#35443C] leading-relaxed">
                    {dossier.statusMessage}
                  </p>
                </div>
              </div>

              <div className="md:col-span-6 md:border-l md:border-[#CFDAD2] md:pl-6 space-y-3.5">
                <div className="flex items-center gap-2 text-[#10241C]">
                  <Calendar
                    className="h-4.5 w-4.5 text-[#2B5816] shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-medium">Prochaines étapes</h3>
                </div>
                <ul className="space-y-3">
                  {dossier.nextSteps.map((step) => (
                    <li key={step.id} className="flex items-start gap-2.5">
                      <span
                        className={
                          step.isPrimary
                            ? "mt-2 h-2 w-2 rounded-full bg-[#FF8D00] shrink-0"
                            : "mt-2 h-2 w-2 rounded-full bg-[#6BAA16] shrink-0"
                        }
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#10241C]">
                          {step.label}
                        </p>
                        <p className="text-xs text-[#4A5951] leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <CandidateInformationRequests
            requests={dossier.informationRequests}
            onSaveDraft={onSaveInformationDraft}
            onSubmit={onSubmitInformationResponse}
            onUploadFile={onUploadInformationFile}
          />

          {/* Rangée 2 : Messages officiels + Évaluation à réaliser */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Messages officiels */}
            <section
              aria-labelledby="candidate-messages-heading"
              className="rounded-[26px] border border-[#E2E5E1] bg-white p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Mail
                      className="h-5 w-5 text-[#10241C] shrink-0"
                      aria-hidden="true"
                    />
                    <h3
                      id="candidate-messages-heading"
                      className="text-lg font-medium text-[#10241C]"
                    >
                      Messages officiels
                    </h3>
                  </div>
                  {unreadCount > 0 && (
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#FF8D00] px-2 text-xs font-mono font-semibold text-[#10241C]">
                      {unreadCount}
                    </span>
                  )}
                </div>

                {dossier.officialMessages.length === 0 ? (
                  <p className="rounded-[18px] bg-[#FBFBF9] border border-[#EFECE2] px-4 py-5 text-sm text-[#555F5A]">
                    Aucun message officiel n’a encore été publié pour votre
                    dossier.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {dossier.officialMessages.slice(0, 2).map((msg) => (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => handleOpenMessage(msg)}
                        className="w-full text-left rounded-[18px] bg-[#FFF8E6] hover:bg-[#FFF0CC] border border-[#F5E0A8] px-4 py-3.5 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="mt-0.5 h-8 w-8 rounded-full bg-[#FF8D00]/20 text-[#8C4D00] inline-flex items-center justify-center shrink-0">
                            <Mail className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#10241C] truncate">
                              {msg.subject}
                            </p>
                            <p className="text-xs font-mono tabular-nums text-[#555F5A] mt-0.5">
                              {msg.sentAt}
                              {!msg.read ? " · Non lu" : ""}
                            </p>
                          </div>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 text-[#555F5A] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {dossier.officialMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllMessagesModal(true)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#10241C] underline underline-offset-4 hover:text-[#8C4D00] self-start cursor-pointer"
                >
                  <span>
                    Voir tous les messages ({dossier.officialMessages.length})
                  </span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </section>

            {/* Évaluation à réaliser */}
            <section
              aria-labelledby="candidate-eval-heading"
              className="rounded-[26px] border border-[#E2E5E1] bg-white p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ClipboardCheck
                      className="h-5 w-5 text-[#10241C] shrink-0"
                      aria-hidden="true"
                    />
                    <h3
                      id="candidate-eval-heading"
                      className="text-lg font-medium text-[#10241C]"
                    >
                      Évaluation à réaliser
                    </h3>
                  </div>
                  {primaryEvaluation && (
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        evaluationStatusMeta[primaryEvaluation.status].className
                      }`}
                    >
                      {evaluationStatusMeta[primaryEvaluation.status].label}
                    </span>
                  )}
                </div>

                {!primaryEvaluation ? (
                  <p className="rounded-[18px] bg-[#FBFBF9] border border-[#EFECE2] px-4 py-5 text-sm text-[#555F5A]">
                    Aucune évaluation n’est demandée à ce stade de votre
                    parcours.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-[#10241C]">
                      {primaryEvaluation.title}
                    </p>
                    <p className="text-sm text-[#555F5A] leading-relaxed">
                      {primaryEvaluation.status === "soumise" ||
                      primaryEvaluation.status === "examinee"
                        ? "Votre rendu a bien été enregistré. Vous pouvez consulter les détails transmis."
                        : "Une évaluation adaptée à votre domaine vous est proposée pour la suite du parcours."}
                    </p>
                  </div>
                )}
              </div>

              {primaryEvaluation && (
                <button
                  type="button"
                  onClick={() => openEvaluationModal(primaryEvaluation)}
                  className={
                    primaryEvaluation.status === "a_realiser" ||
                    primaryEvaluation.status === "en_cours"
                      ? "w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF8D00] hover:bg-[#E67E00] text-[#10241C] font-semibold text-sm min-h-[46px] px-5 transition-colors cursor-pointer"
                      : "w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E8EFEA] hover:bg-[#DAE3DC] text-[#10241C] font-medium text-sm min-h-[46px] px-5 transition-colors cursor-pointer"
                  }
                >
                  <ExternalLink
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {primaryEvaluation.status === "soumise" ||
                    primaryEvaluation.status === "examinee"
                      ? "Consulter mon rendu"
                      : "Commencer mon évaluation"}
                  </span>
                </button>
              )}
            </section>
          </div>

          {/* Rangée 3 : Mes pièces jointes + Besoin d'aide ? */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Mes pièces jointes */}
            <section
              aria-labelledby="candidate-files-heading"
              className="rounded-[26px] border border-[#E2E5E1] bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <Paperclip
                  className="h-5 w-5 text-[#10241C] shrink-0"
                  aria-hidden="true"
                />
                <h3
                  id="candidate-files-heading"
                  className="text-lg font-medium text-[#10241C]"
                >
                  Mes pièces jointes
                </h3>
              </div>

              {dossier.attachments.length === 0 ? (
                <p className="rounded-[18px] bg-[#FBFBF9] border border-[#EFECE2] px-4 py-4 text-sm text-[#555F5A]">
                  Aucune pièce jointe n’est associée à votre dossier.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {dossier.attachments.map((att) => {
                    const safeDownload = sanitizeExternalUrl(att.downloadUrl);
                    return (
                      <li
                        key={att.id}
                        className="flex items-center justify-between gap-3 rounded-[16px] bg-[#FBFBF9] border border-[#E2E5E1] px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText
                            className="h-4.5 w-4.5 text-[#555F5A] shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            {safeDownload ? (
                              <a
                                href={safeDownload}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-medium text-[#10241C] underline-offset-4 hover:underline block truncate"
                              >
                                {att.fileName}
                              </a>
                            ) : (
                              <p className="text-sm font-medium text-[#10241C] truncate">
                                {att.fileName}
                              </p>
                            )}
                            <p className="text-xs font-mono tabular-nums text-[#555F5A]">
                              {formatBytes(att.sizeBytes)} · {att.uploadedAt}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F3DF] text-[#2B5816] px-2.5 py-1 text-xs font-medium shrink-0">
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>{att.statusLabel}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Besoin d'aide ? */}
            <section
              aria-labelledby="candidate-help-heading"
              className="rounded-[26px] bg-[#E8EFEA] p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <Headphones
                    className="h-5 w-5 text-[#10241C] shrink-0"
                    aria-hidden="true"
                  />
                  <h3
                    id="candidate-help-heading"
                    className="text-lg font-medium text-[#10241C]"
                  >
                    Besoin d’aide ?
                  </h3>
                </div>
                <p className="text-sm text-[#35443C] leading-relaxed">
                  Notre équipe reste joignable pour toute question liée à votre
                  dossier de collaboration. Indiquez toujours votre référence{" "}
                  <span className="font-mono font-medium text-[#10241C]">
                    {dossier.reference}
                  </span>
                  .
                </p>
              </div>

              <a
                href={`mailto:${BRAND_CONTACT.email}?subject=${encodeURIComponent(
                  `Question dossier ${dossier.reference}`,
                )}`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#10241C] bg-white hover:bg-[#10241C] hover:text-white text-[#10241C] font-medium text-sm min-h-[46px] px-5 transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Nous contacter</span>
              </a>
            </section>
          </div>

          {/* Gestion du dossier (liens + retrait/suppression) */}
          <section
            aria-label="Informations personnelles et confidentialité du dossier"
            className="rounded-[26px] border border-[#E2E5E1] bg-white p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-base font-medium text-[#10241C]">
                  Gérer ma candidature et mes données
                </h3>
                <p className="text-xs text-[#555F5A] mt-0.5 leading-relaxed">
                  Ce parcours concerne une démarche de collaboration et ne
                  constitue pas une promesse d’emploi ni de rémunération fixe.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openPrivacyModal("retrait")}
                  disabled={dossier.pendingPrivacyRequest?.type === "retrait"}
                >
                  Demander le retrait
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={
                    <Trash2
                      className="h-3.5 w-3.5 text-[#D63B1E]"
                      aria-hidden="true"
                    />
                  }
                  onClick={() => openPrivacyModal("suppression")}
                  disabled={
                    dossier.pendingPrivacyRequest?.type === "suppression"
                  }
                  className="text-[#9B230E] hover:bg-[#FCEAE6]"
                >
                  Demander la suppression
                </Button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFECE2] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[#10241C]">
                  Autorisation de recontact
                </p>
                <p className="text-xs text-[#555F5A] leading-relaxed">
                  Cette autorisation permet à MonarQue Group de conserver votre
                  dossier pour vous contacter si une opportunité correspond à
                  votre profil.
                </p>
              </div>
              {dossier.consents?.some(
                (consent) => consent.kind === "CONTACT" && !consent.revokedAt,
              ) ? (
                <Button
                  variant="ghost"
                  size="sm"
                  loading={isRevokingContactConsent}
                  disabled={isRevokingContactConsent}
                  onClick={() => void handleRevokeContactConsent()}
                  className="shrink-0 text-[#9B230E] hover:bg-[#FCEAE6]"
                >
                  Ne plus être recontacté
                </Button>
              ) : (
                <span className="text-xs font-medium text-[#555F5A] shrink-0">
                  Autorisation retirée
                </span>
              )}
            </div>

            {(safeWebsiteUrl || safeProjectsUrl) && (
              <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#EFECE2] text-xs">
                {safeWebsiteUrl && (
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#10241C] hover:text-[#8C4D00] underline underline-offset-4"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Profil / site déclaré</span>
                  </a>
                )}
                {safeProjectsUrl && (
                  <a
                    href={safeProjectsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#10241C] hover:text-[#8C4D00] underline underline-offset-4"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Liens de projets partagés</span>
                  </a>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modale d'édition des informations modifiables */}
      <Modal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Modifier mes informations"
        subtitle="Mettez à jour les informations que le portail autorise à modifier. La référence, le domaine et le statut restent gérés par l’équipe MonarQue Group."
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowEditModal(false)}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={isSavingProfile}
              onClick={handleSaveProfile}
            >
              Enregistrer
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          {editError && <Alert variant="error">{editError}</Alert>}
          <TextField
            id="edit-phone"
            label="Téléphone"
            value={editDraft.phone}
            onChange={(e) =>
              setEditDraft((prev) => ({ ...prev, phone: e.target.value }))
            }
            placeholder="+243 ..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              id="edit-mode"
              label="Mode de collaboration souhaité"
              required
              value={editDraft.collaborationMode}
              onChange={(e) =>
                setEditDraft((prev) => ({
                  ...prev,
                  collaborationMode: e.target.value as CollaborationMode,
                }))
              }
              options={COLLABORATION_MODES.map((m) => ({
                value: m.id,
                label: m.label,
              }))}
            />
            <SelectField
              id="edit-availability"
              label="Disponibilité"
              value={editDraft.availabilityWindow}
              onChange={(e) =>
                setEditDraft((prev) => ({
                  ...prev,
                  availabilityWindow: e.target.value,
                }))
              }
              options={AVAILABILITY_OPTIONS.map((opt) => ({
                value: opt,
                label: opt,
              }))}
            />
          </div>

          <TextAreaField
            id="edit-expectations"
            label="Attentes vis-à-vis de la collaboration"
            rows={4}
            value={editDraft.expectations}
            onChange={(e) =>
              setEditDraft((prev) => ({
                ...prev,
                expectations: e.target.value,
              }))
            }
          />
        </form>
      </Modal>

      {/* Modale lecture d'un message officiel */}
      <Modal
        open={Boolean(selectedMessage)}
        onClose={() => setSelectedMessage(null)}
        title={selectedMessage?.subject ?? "Message officiel"}
        subtitle={
          selectedMessage
            ? `${selectedMessage.senderLabel} · ${selectedMessage.sentAt}`
            : undefined
        }
        footer={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setSelectedMessage(null)}
          >
            Fermer
          </Button>
        }
      >
        {selectedMessage && (
          <div className="space-y-4">
            <p className="text-sm text-[#10241C] leading-relaxed whitespace-pre-line">
              {selectedMessage.body}
            </p>
          </div>
        )}
      </Modal>

      {/* Modale historique des messages officiels */}
      <Modal
        open={showAllMessagesModal}
        onClose={() => setShowAllMessagesModal(false)}
        title="Tous les messages officiels"
        subtitle={`Échanges publiés pour le dossier ${dossier.reference}.`}
        footer={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowAllMessagesModal(false)}
          >
            Fermer
          </Button>
        }
      >
        <div className="space-y-3">
          {dossier.officialMessages.map((msg) => (
            <button
              key={msg.id}
              type="button"
              onClick={() => {
                setShowAllMessagesModal(false);
                handleOpenMessage(msg);
              }}
              className="w-full text-left rounded-[18px] border border-[#E2E5E1] hover:bg-[#E8EFEA]/55 p-4 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-[#10241C]">
                  {msg.subject}
                </p>
                <span className="text-xs font-mono tabular-nums text-[#555F5A] shrink-0">
                  {msg.sentAt}
                </span>
              </div>
              <p className="text-xs text-[#555F5A] mt-1 line-clamp-2">
                {msg.body}
              </p>
            </button>
          ))}
        </div>
      </Modal>

      {/* Modale évaluation */}
      <Modal
        open={Boolean(activeEvaluation)}
        onClose={() => setActiveEvaluation(null)}
        title={activeEvaluation?.title ?? "Évaluation"}
        subtitle={
          activeEvaluation
            ? `${activeEvaluation.formatLabel} · ${activeEvaluation.dueLabel ?? "Sans échéance figée"}`
            : undefined
        }
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveEvaluation(null)}
            >
              Fermer
            </Button>
            {activeEvaluation &&
              (activeEvaluation.status === "a_realiser" ||
                activeEvaluation.status === "en_cours") && (
                <Button
                  variant="primary"
                  size="sm"
                  loading={isSubmittingEval}
                  leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
                  onClick={handleSubmitEval}
                >
                  Transmettre mon rendu
                </Button>
              )}
          </>
        }
      >
        {activeEvaluation && (
          <form onSubmit={handleSubmitEval} className="space-y-5">
            <div className="rounded-[18px] bg-[#E8EFEA] p-4 text-sm text-[#10241C] leading-relaxed">
              <p className="font-medium mb-1">Consigne</p>
              <p className="text-[#35443C]">{activeEvaluation.instructions}</p>
            </div>

            {evalError && <Alert variant="error">{evalError}</Alert>}

            {activeEvaluation.status === "soumise" ||
            activeEvaluation.status === "examinee" ? (
              <div className="space-y-3 rounded-[18px] border border-[#E2E5E1] bg-[#FBFBF9] p-4 text-sm">
                <p className="font-medium text-[#2B5816]">
                  Rendu transmis
                  {activeEvaluation.submittedAt
                    ? ` le ${activeEvaluation.submittedAt}`
                    : ""}
                  .
                </p>
                {activeEvaluation.submittedLink &&
                  sanitizeExternalUrl(activeEvaluation.submittedLink) && (
                    <a
                      href={
                        sanitizeExternalUrl(activeEvaluation.submittedLink) ??
                        "#"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#10241C] underline underline-offset-4 break-all"
                    >
                      <ExternalLink
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{activeEvaluation.submittedLink}</span>
                    </a>
                  )}
                {activeEvaluation.submittedNote && (
                  <p className="text-[#35443C] whitespace-pre-line">
                    {activeEvaluation.submittedNote}
                  </p>
                )}
              </div>
            ) : (
              <>
                <TextField
                  id="eval-link"
                  label="Lien vers votre rendu (dépôt, maquette ou document)"
                  type="url"
                  value={evalLink}
                  onChange={(e) => setEvalLink(e.target.value)}
                  placeholder="https://..."
                />
                <TextAreaField
                  id="eval-note"
                  label="Présentation de votre démarche"
                  rows={4}
                  value={evalNote}
                  onChange={(e) => setEvalNote(e.target.value)}
                  placeholder="Expliquez brièvement vos choix et ce que vous souhaitez porter à l’attention de l’équipe."
                />
              </>
            )}
          </form>
        )}
      </Modal>

      {/* Modale de confirmation destructive : retrait ou suppression */}
      <Modal
        open={Boolean(privacyModalType)}
        onClose={() => setPrivacyModalType(null)}
        title={
          privacyModalType === "retrait"
            ? "Demander le retrait de ma candidature"
            : "Demander la suppression de mes données"
        }
        subtitle={`Action sensible concernant le dossier ${dossier.reference}.`}
        maxWidthClass="max-w-lg"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPrivacyModalType(null)}
            >
              Annuler
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={isSubmittingPrivacy}
              onClick={handleConfirmPrivacyRequest}
            >
              Confirmer la demande
            </Button>
          </>
        }
      >
        <form onSubmit={handleConfirmPrivacyRequest} className="space-y-4">
          <Alert variant="error" title="Veuillez vérifier avant de confirmer">
            {privacyModalType === "retrait"
              ? "Le retrait met fin à l’examen en cours de votre candidature de collaboration."
              : "Une demande de suppression déclenche la procédure de suppression de vos données personnelles selon la politique de confidentialité."}
          </Alert>

          {privacyError && <Alert variant="error">{privacyError}</Alert>}

          <TextAreaField
            id="privacy-reason"
            label="Motif ou précision"
            rows={3}
            value={privacyReason}
            onChange={(e) => setPrivacyReason(e.target.value)}
            placeholder="Vous pouvez préciser le motif de votre demande si vous le souhaitez."
          />

          <CheckboxField
            id="privacy-confirm-check"
            checked={privacyConfirmed}
            onChange={setPrivacyConfirmed}
            label={
              privacyModalType === "retrait"
                ? "Je confirme souhaiter le retrait de ma candidature."
                : "Je confirme demander la suppression de mes données liées à ce dossier."
            }
          />
        </form>
      </Modal>
    </div>
  );
}
