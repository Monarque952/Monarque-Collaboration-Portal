"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Lock, Save, Trash2 } from "lucide-react";
import {
  APPLICATION_KINDS,
  AVAILABILITY_OPTIONS,
  BRAND_CONTACT,
  COLLABORATION_MODES,
  CONTRIBUTION_DOMAINS,
  CONTRIBUTION_TYPES,
  DECLARED_LEVEL_OPTIONS,
  DOCUMENT_SLOTS,
  PREFERRED_COMMUNICATION_OPTIONS,
  SPONTANEOUS_EXPERTISES,
  WIZARD_STEPS,
} from "@/data/portal-content";
import {
  discardDraft,
  IS_MOCK_MODE,
  retryApplicationUploads,
  saveDraft,
  SubmissionUploadError,
  submitApplication,
} from "@/lib/api/monarque-portal-api";
import {
  ApiError,
  ApplicationDraft,
  ApplicationKind,
  ApplicationStep,
  CollaborationMode,
  ContributionDomainId,
  ContributionTypeOption,
  DocumentCategory,
  ProfileType,
  PreferredCommunication,
  SubmissionResult,
  UploadedDocument,
} from "@/types/portal";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EditorialCard } from "@/components/ui/EditorialCard";
import { FileUploader } from "@/components/ui/FileUploader";
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/FormControls";
import { Modal } from "@/components/ui/Modal";
import { StepProgress } from "@/components/ui/StepProgress";
import { cn } from "@/lib/utils";
import { trackAnalyticsEvent } from "@/lib/analytics";

export interface ApplicationWizardViewProps {
  draft: ApplicationDraft;
  onDraftChange: (updated: ApplicationDraft) => void;
  onSubmitted: (result: SubmissionResult) => void;
  onCancelToHome: () => void;
}

type FieldErrors = Record<string, string>;

function isValidExternalUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function invalidExternalUrl(value: string): boolean {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .some((item) => !isValidExternalUrl(item));
}

const PROFILE_TYPES: { id: ProfileType; label: string }[] = [
  { id: "personne", label: "Personne" },
  { id: "collectif", label: "Collectif" },
  { id: "organisation", label: "Organisation" },
];

export function ApplicationWizardView({
  draft,
  onDraftChange,
  onSubmitted,
  onCancelToHome,
}: ApplicationWizardViewProps) {
  const [maxReachedStep, setMaxReachedStep] = useState<ApplicationStep>(
    draft.currentStep,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [docErrors, setDocErrors] = useState<
    Partial<Record<DocumentCategory, string>>
  >({});
  const [globalError, setGlobalError] = useState<string>("");
  const [saveNotice, setSaveNotice] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [pendingUploadReference, setPendingUploadReference] = useState<
    string | null
  >(null);
  const latestDraftRef = useRef(draft);

  useEffect(() => {
    latestDraftRef.current = draft;
  }, [draft]);

  const currentStep = draft.currentStep;
  const activeMeta = WIZARD_STEPS.find((s) => s.number === currentStep)!;

  const readyDocs = useMemo(
    () => draft.documents.filter((d) => d.status === "ready"),
    [draft.documents],
  );

  const uploadingDocs = useMemo(
    () => draft.documents.filter((d) => d.status === "uploading"),
    [draft.documents],
  );

  const selectedPrimaryDomain = CONTRIBUTION_DOMAINS.find(
    (d) => d.id === draft.collaboration.targetNeedId,
  );
  const selectedSecondaryDomain = CONTRIBUTION_DOMAINS.find(
    (d) => d.id === draft.collaboration.secondaryNeedId,
  );
  const selectedSpontaneousExpertise = SPONTANEOUS_EXPERTISES.find(
    (item) => item.id === draft.collaboration.spontaneousExpertise,
  );
  const selectedMode = COLLABORATION_MODES.find(
    (m) => m.id === draft.collaboration.collaborationMode,
  );
  const selectedKind = APPLICATION_KINDS.find(
    (k) => k.id === draft.collaboration.applicationKind,
  );
  const isTargetedApplication =
    draft.collaboration.applicationKind === "ciblee";
  const isOtherTransversalExpertise =
    draft.collaboration.spontaneousExpertise === "autre_transversal";
  const isPersonProfile = draft.identity.profileType === "personne";
  const profileNameLabel = isPersonProfile
    ? "Nom et prénom"
    : draft.identity.profileType === "collectif"
      ? "Nom du référent"
      : "Nom du représentant";
  const profileNamePlaceholder = isPersonProfile
    ? "Prénom et nom"
    : draft.identity.profileType === "collectif"
      ? "Prénom et nom du référent"
      : "Prénom et nom du représentant";
  const organizationLabel =
    draft.identity.profileType === "collectif"
      ? "Nom du collectif"
      : draft.identity.profileType === "organisation"
        ? "Dénomination de l’organisation"
        : "Organisation associée";

  const draftSnapshot = useMemo(
    () =>
      JSON.stringify({
        currentStep: draft.currentStep,
        identity: draft.identity,
        collaboration: draft.collaboration,
        proposal: draft.proposal,
      }),
    [draft.currentStep, draft.identity, draft.collaboration, draft.proposal],
  );

  useEffect(() => {
    const hasContent = Boolean(
      draft.identity.fullName.trim() ||
      draft.identity.email.trim() ||
      draft.collaboration.targetNeedId ||
      draft.collaboration.spontaneousExpertise ||
      draft.proposal.title.trim() ||
      draft.proposal.presentation.trim(),
    );
    if (!hasContent) return;

    const timeout = window.setTimeout(() => {
      void saveDraft(draft)
        .then((saved) => {
          // The save started from an older render. Preserve every newer local
          // change, especially files selected while the request was pending.
          const current = latestDraftRef.current;
          const merged = {
            ...current,
            draftId: saved.draftId ?? current.draftId,
            lastSavedAt: saved.lastSavedAt,
          };
          latestDraftRef.current = merged;
          onDraftChange(merged);
          trackAnalyticsEvent("application_draft_saved", {
            step: merged.currentStep,
            save_mode: "automatic",
          });
          setSaveNotice(
            `Brouillon sauvegardé automatiquement (${saved.lastSavedAt}).`,
          );
        })
        .catch((err: unknown) => {
          const apiErr = err as ApiError;
          setGlobalError(
            apiErr?.message ??
              "Le brouillon n’a pas pu être sauvegardé automatiquement.",
          );
        });
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [draftSnapshot]);

  useEffect(() => {
    trackAnalyticsEvent("application_step_view", {
      step: currentStep,
      application_kind: draft.collaboration.applicationKind,
      profile_type: draft.identity.profileType,
    });
  }, [
    currentStep,
    draft.collaboration.applicationKind,
    draft.identity.profileType,
  ]);

  const clearFieldError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateStep = (step: ApplicationStep): boolean => {
    const nextErrors: FieldErrors = {};
    const nextDocErrors: Partial<Record<DocumentCategory, string>> = {};

    if (step === 1) {
      if (!draft.identity.fullName.trim()) {
        nextErrors.fullName =
          "Veuillez renseigner votre nom complet ou votre dénomination.";
      }
      const email = draft.identity.email.trim();
      if (!email) {
        nextErrors.email =
          "Une adresse e-mail est nécessaire pour le suivi de votre candidature.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        nextErrors.email = "Le format de cette adresse e-mail semble invalide.";
      }
      if (isPersonProfile) {
        const age = Number(draft.identity.ageDeclared);
        if (
          draft.identity.ageDeclared &&
          (!Number.isInteger(age) || age < 16 || age > 120)
        ) {
          nextErrors.ageDeclared =
            "Indiquez un âge compris entre 16 et 120 ans.";
        }
      }
      if (
        draft.identity.preferredCommunication === "PHONE" &&
        !draft.identity.phone.trim()
      ) {
        nextErrors.phone =
          "Un numéro de téléphone est requis pour ce canal préféré.";
      }
      if (
        draft.identity.preferredCommunication === "TELEGRAM" &&
        !draft.identity.telegramHandle.trim()
      ) {
        nextErrors.telegramHandle =
          "Indiquez votre identifiant Telegram pour être contacté sur ce canal.";
      }
      if (!draft.identity.residenceCity.trim()) {
        nextErrors.residenceCity =
          "Indiquez votre ville ou pays de résidence pour faciliter la mise en relation.";
      }
      if (!isPersonProfile && !draft.identity.organization.trim()) {
        nextErrors.organization =
          draft.identity.profileType === "collectif"
            ? "Indiquez le nom du collectif."
            : "Indiquez la dénomination de l’organisation.";
      }
      if (!isPersonProfile && !draft.identity.representativeRole.trim()) {
        nextErrors.representativeRole =
          draft.identity.profileType === "collectif"
            ? "Indiquez le rôle du référent dans le collectif."
            : "Indiquez la fonction du représentant dans l’organisation.";
      }
      if (!draft.identity.preferredCommunication) {
        nextErrors.preferredCommunication =
          "Choisissez votre moyen de communication préféré.";
      }
      if (
        draft.identity.websiteOrLinkedIn.trim() &&
        !isValidExternalUrl(draft.identity.websiteOrLinkedIn)
      ) {
        nextErrors.websiteOrLinkedIn =
          "Utilisez une URL complète commençant par http:// ou https://.";
      }
    }

    if (step === 2) {
      if (isTargetedApplication && !draft.collaboration.targetNeedId) {
        nextErrors.primaryDomain = "Sélectionnez le besoin ciblé.";
      }
      if (!isTargetedApplication && !draft.collaboration.spontaneousExpertise) {
        nextErrors.spontaneousExpertise =
          "Sélectionnez l’expertise ou la contribution que vous proposez.";
      }
      if (
        !isTargetedApplication &&
        isOtherTransversalExpertise &&
        draft.collaboration.expertiseDetails.trim().length < 40
      ) {
        nextErrors.expertiseDetails =
          "Précisez cette expertise ou contribution en au moins 40 caractères.";
      }
      if (!draft.collaboration.collaborationMode) {
        nextErrors.collaborationMode =
          "Précisez votre ville ou le mode de collaboration envisagé.";
      }
      if (!draft.collaboration.availabilityWindow) {
        nextErrors.availabilityWindow =
          "Indiquez votre disponibilité actuelle.";
      }
      if (!draft.collaboration.declaredLevel) {
        nextErrors.declaredLevel = "Indiquez votre niveau actuel.";
      }
      if (!draft.collaboration.contributionType) {
        nextErrors.contributionType = "Choisissez un type de contribution.";
      }
    }

    if (step === 3) {
      if (!draft.proposal.title.trim()) {
        nextErrors.title = "Donnez un intitulé à votre proposition.";
      }
      if (draft.proposal.presentation.trim().length < 40) {
        nextErrors.presentation =
          "Rédigez une présentation d’au moins 40 caractères pour situer votre parcours.";
      }
      if (!draft.proposal.expectations.trim()) {
        nextErrors.expectations =
          "Précisez vos attentes concernant cette collaboration.";
      }
      if (!draft.proposal.aiUseDeclaration.trim()) {
        nextErrors.aiUseDeclaration =
          "Indiquez si vous avez utilisé ou non un outil d’intelligence artificielle pour préparer ce dossier.";
      }
      if (
        draft.proposal.projectLinks.trim() &&
        invalidExternalUrl(draft.proposal.projectLinks)
      ) {
        nextErrors.projectLinks =
          "Chaque lien doit être une URL complète commençant par http:// ou https://.";
      }
      if (!draft.proposal.consentAccuracy) {
        nextErrors.consentAccuracy =
          "Veuillez confirmer l’exactitude des informations transmises.";
      }
      if (!draft.proposal.acknowledgeNonSalary) {
        nextErrors.acknowledgeNonSalary =
          "Veuillez confirmer votre compréhension du modèle de collaboration.";
      }
      if (!draft.proposal.consentProcessing) {
        nextErrors.consentProcessing =
          "Veuillez accepter le traitement de votre candidature selon la politique de confidentialité.";
      }
      if (!draft.proposal.consentContact) {
        nextErrors.consentContact =
          "Veuillez accepter la conservation de votre dossier pour un éventuel recontact.";
      }
      if (!draft.proposal.consentCollaboration) {
        nextErrors.consentCollaboration =
          "Veuillez accepter les conditions de collaboration.";
      }
      if (!draft.proposal.consentAiPolicy) {
        nextErrors.consentAiPolicy =
          "Veuillez accepter les règles d’utilisation de l’IA.";
      }
    }

    if (step === 4) {
      if (uploadingDocs.length > 0) {
        setGlobalError(
          "Veuillez patienter jusqu’à la fin du téléversement en cours.",
        );
        return false;
      }

      for (const slot of DOCUMENT_SLOTS) {
        if (slot.baseRequired) {
          const count = readyDocs.filter(
            (d) => d.category === slot.category,
          ).length;
          if (count === 0) {
            nextDocErrors[slot.category] =
              `Cette pièce est requise avant l’envoi (« ${slot.title} »).`;
          }
        }
      }
    }

    setErrors(nextErrors);
    setDocErrors(nextDocErrors);

    const hasErrors =
      Object.keys(nextErrors).length > 0 ||
      Object.keys(nextDocErrors).length > 0;

    if (hasErrors) {
      trackAnalyticsEvent("application_validation_error", {
        step,
        error_count: Object.keys(nextErrors).length,
        document_error_count: Object.keys(nextDocErrors).length,
      });
      setGlobalError(
        step === 4
          ? "Ajoutez les pièces requises signalées ci-dessous avant d’envoyer votre dossier."
          : "Certains champs obligatoires doivent être complétés avant de poursuivre.",
      );
      return false;
    }

    setGlobalError("");
    return true;
  };

  const scrollTopSmooth = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGoToStep = (step: ApplicationStep) => {
    setGlobalError("");
    onDraftChange({ ...draft, currentStep: step });
    scrollTopSmooth();
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < 4) {
      const nextStep = (currentStep + 1) as ApplicationStep;
      const stepCompletionEvents = {
        1: "application_step_1_completed",
        2: "application_step_2_completed",
        3: "application_step_3_completed",
      } as const;
      trackAnalyticsEvent("application_step_continue", {
        step: currentStep,
        application_kind: draft.collaboration.applicationKind,
        profile_type: draft.identity.profileType,
      });
      trackAnalyticsEvent(stepCompletionEvents[currentStep as 1 | 2 | 3], {
        application_kind: draft.collaboration.applicationKind,
        profile_type: draft.identity.profileType,
      });
      setMaxReachedStep((prev) => (nextStep > prev ? nextStep : prev));
      onDraftChange({ ...draft, currentStep: nextStep });
      scrollTopSmooth();
    }
  };

  const handlePrev = () => {
    setGlobalError("");
    if (currentStep > 1) {
      onDraftChange({
        ...draft,
        currentStep: (currentStep - 1) as ApplicationStep,
      });
      scrollTopSmooth();
    }
  };

  const handleSaveDraft = async () => {
    setGlobalError("");
    setSaveNotice("");
    setIsSaving(true);
    try {
      const saved = await saveDraft(draft);
      onDraftChange(saved);
      trackAnalyticsEvent("application_draft_saved", {
        step: saved.currentStep,
        save_mode: "manual",
      });
      setSaveNotice(
        IS_MOCK_MODE
          ? `Brouillon sauvegardé dans la session d’aperçu (${saved.lastSavedAt}). En production, la sauvegarde s’effectue par cookie sécurisé.`
          : `Brouillon sauvegardé (${saved.lastSavedAt}) via votre session sécurisée.`,
      );
    } catch (err) {
      const apiErr = err as ApiError;
      setGlobalError(apiErr?.message ?? "Échec de la sauvegarde du brouillon.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    await discardDraft();
    setConfirmResetOpen(false);
    onCancelToHome();
  };

  const handleDocumentsChange = (
    updater: (prev: UploadedDocument[]) => UploadedDocument[],
  ) => {
    const current = latestDraftRef.current;
    const nextDocs = updater(current.documents);
    const nextDraft = { ...current, documents: nextDocs };
    latestDraftRef.current = nextDraft;
    onDraftChange(nextDraft);
    setDocErrors((prev) => {
      const copy = { ...prev };
      for (const slot of DOCUMENT_SLOTS) {
        if (
          nextDocs.some(
            (d) => d.category === slot.category && d.status === "ready",
          )
        ) {
          delete copy[slot.category];
        }
      }
      return copy;
    });
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;
    setGlobalError("");
    setIsSubmitting(true);
    trackAnalyticsEvent("application_submit_attempted", {
      application_kind: draft.collaboration.applicationKind,
      profile_type: draft.identity.profileType,
    });
    try {
      const result = await submitApplication(draft);
      trackAnalyticsEvent("application_submit_succeeded", {
        application_kind: draft.collaboration.applicationKind,
        profile_type: draft.identity.profileType,
      });
      onSubmitted(result);
      scrollTopSmooth();
    } catch (err) {
      if (err instanceof SubmissionUploadError) {
        setPendingUploadReference(err.reference);
      }
      const apiErr = err as ApiError;
      trackAnalyticsEvent("application_submit_failed", {
        application_kind: draft.collaboration.applicationKind,
        profile_type: draft.identity.profileType,
        reason:
          err instanceof SubmissionUploadError
            ? "upload_failed"
            : "request_failed",
      });
      setGlobalError(
        apiErr?.message ??
          "Une erreur est survenue lors de l’envoi de votre candidature.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryUploads = async () => {
    if (!pendingUploadReference) return;
    setGlobalError("");
    setIsSubmitting(true);
    trackAnalyticsEvent("application_submit_attempted", {
      application_kind: draft.collaboration.applicationKind,
      profile_type: draft.identity.profileType,
      retry: true,
    });
    try {
      const result = await retryApplicationUploads(
        pendingUploadReference,
        draft,
      );
      trackAnalyticsEvent("application_submit_succeeded", {
        application_kind: draft.collaboration.applicationKind,
        profile_type: draft.identity.profileType,
        retry: true,
      });
      onSubmitted(result);
      scrollTopSmooth();
    } catch (err) {
      const apiErr = err as ApiError;
      if (err instanceof SubmissionUploadError) {
        setPendingUploadReference(err.reference);
      }
      trackAnalyticsEvent("application_submit_failed", {
        application_kind: draft.collaboration.applicationKind,
        profile_type: draft.identity.profileType,
        reason: "upload_failed",
        retry: true,
      });
      setGlobalError(
        apiErr?.message ??
          "Une pièce jointe n’a pas pu être transmise. Vous pouvez réessayer.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBFBF9] min-h-[calc(100vh-140px)] pb-28 md:pb-20">
      <div className="mq-container pt-10 sm:pt-14 space-y-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onCancelToHome}
              className="inline-flex items-center gap-2 text-sm text-[#555F5A] hover:text-[#10241C] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour à l’accueil</span>
            </button>

            <div className="flex items-center gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                loading={isSaving}
                leftIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleSaveDraft}
              >
                Sauvegarder le brouillon
              </Button>
              {draft.draftId && (
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  aria-label="Supprimer le brouillon"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-[#E7ECE8] text-[#555F5A] hover:text-[#D63B1E] hover:bg-[#FCEAE6] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <StepProgress
            currentStep={currentStep}
            maxReachedStep={maxReachedStep}
            onSelectStep={handleGoToStep}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-2">
          <aside className="lg:col-span-5 space-y-7 lg:sticky lg:top-[106px]">
            <div className="space-y-4">
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
                {selectedKind?.label ?? "Candidature"} · Sans compte
              </p>
              <h1 className="text-[2.25rem] sm:text-[3.05rem] font-normal leading-[1.06] tracking-[-0.032em] text-[#10241C]">
                Déposer ma candidature.
              </h1>
              <p className="text-[15px] text-[#555F5A] leading-[1.65] max-w-md">
                Ce parcours nous permet de comprendre votre profil et
                d’identifier les opportunités correspondant à vos compétences et
                à vos objectifs. Si une collaboration est envisagée, son rôle,
                ses objectifs, sa durée et sa rémunération ou contrepartie sont
                clarifiés avant toute contribution.
              </p>
            </div>

            <div className="space-y-1 hidden lg:block">
              <p className="text-lg font-normal text-[#10241C]">
                {BRAND_CONTACT.email}
              </p>
              <p className="text-sm text-[#555F5A]">{BRAND_CONTACT.location}</p>
            </div>

            <EditorialCard
              tone="sage"
              padding="md"
              className="hidden lg:block space-y-4"
            >
              <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#555F5A]">
                Récapitulatif en cours
              </p>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#555F5A] shrink-0">Type</dt>
                  <dd className="font-medium text-[#10241C] text-right truncate">
                    {selectedKind?.label}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#555F5A] shrink-0">Profil</dt>
                  <dd className="font-medium text-[#10241C] text-right truncate">
                    {draft.identity.fullName.trim() || "À renseigner"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#555F5A] shrink-0">
                    {isTargetedApplication
                      ? "Domaine ciblé"
                      : "Expertise proposée"}
                  </dt>
                  <dd className="font-medium text-[#10241C] text-right truncate max-w-[210px]">
                    {isTargetedApplication
                      ? (selectedPrimaryDomain?.title ?? "Non sélectionné")
                      : (selectedSpontaneousExpertise?.label ??
                        "Non sélectionnée")}
                  </dd>
                </div>
                {selectedSecondaryDomain && (
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#555F5A] shrink-0">Secondaire</dt>
                    <dd className="font-medium text-[#10241C] text-right truncate max-w-[210px]">
                      {selectedSecondaryDomain.title}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#555F5A] shrink-0">Mode</dt>
                  <dd className="font-medium text-[#10241C] text-right truncate">
                    {selectedMode?.label ?? "À préciser"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#555F5A] shrink-0">Pièces jointes</dt>
                  <dd className="font-mono text-xs font-medium text-[#10241C] tabular-nums">
                    {readyDocs.length} fichier{readyDocs.length > 1 ? "s" : ""}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#10241C]/10 flex items-center justify-between gap-2 text-xs text-[#555F5A]">
                <span className="inline-flex items-center gap-1.5">
                  <Lock
                    className="h-3.5 w-3.5 text-[#4E8A35]"
                    aria-hidden="true"
                  />
                  <span>
                    {draft.lastSavedAt
                      ? `Brouillon sauvé à ${draft.lastSavedAt}`
                      : "Sans compte · Cookie sécurisé"}
                  </span>
                </span>
              </div>
            </EditorialCard>

            <div className="relative hidden lg:block aspect-[16/10] w-full rounded-[24px] overflow-hidden bg-[#E8EFEA]">
              <Image
                src="/images/mq_ref_hero_duo_1798221496323.jpg"
                alt="Collaborateurs échangeant autour d’une tablette"
                fill
                sizes="33vw"
                className="object-cover"
              />
            </div>
          </aside>

          <div className="lg:col-span-7 space-y-5">
            {saveNotice && (
              <Alert variant="success" onDismiss={() => setSaveNotice("")}>
                {saveNotice}
              </Alert>
            )}

            {globalError && (
              <Alert variant="error" title="Vérification requise">
                <div className="space-y-3">
                  <p>{globalError}</p>
                  {pendingUploadReference && (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={isSubmitting}
                      onClick={handleRetryUploads}
                    >
                      Réessayer les pièces jointes
                    </Button>
                  )}
                </div>
              </Alert>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <EditorialCard padding="lg" className="space-y-7">
                  <div className="space-y-1.5">
                    <h2 className="text-2xl sm:text-[1.75rem] font-normal text-[#10241C] tracking-tight">
                      {activeMeta.label}
                    </h2>
                    <p className="text-sm text-[#555F5A] leading-relaxed">
                      {activeMeta.subtitle}
                    </p>
                  </div>

                  {/* ÉTAPE 1 — IDENTITÉ ET CONTACT */}
                  {currentStep === 1 && (
                    <div className="space-y-5">
                      <div className="space-y-2.5">
                        <span className="text-sm font-medium text-[#10241C] block">
                          Type de démarche
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {APPLICATION_KINDS.map((kind) => {
                            const selected =
                              draft.collaboration.applicationKind === kind.id;
                            return (
                              <button
                                key={kind.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  clearFieldError("primaryDomain");
                                  clearFieldError("spontaneousExpertise");
                                  clearFieldError("expertiseDetails");
                                  onDraftChange({
                                    ...draft,
                                    collaboration: {
                                      ...draft.collaboration,
                                      applicationKind:
                                        kind.id as ApplicationKind,
                                    },
                                  });
                                }}
                                className={cn(
                                  "px-4 py-2.5 text-sm rounded-full transition-colors cursor-pointer whitespace-nowrap",
                                  selected
                                    ? "bg-[#10241C] text-[#FBFBF9]"
                                    : "bg-[#E7ECE8] text-[#10241C] hover:bg-[#DAE3DC]",
                                )}
                              >
                                {kind.label}
                              </button>
                            );
                          })}
                        </div>
                        {selectedKind?.hint && (
                          <p className="text-sm text-[#53665C]">
                            {selectedKind.hint}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        <span className="text-sm font-medium text-[#10241C] block">
                          Vous candidatez en tant que
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {PROFILE_TYPES.map((type) => {
                            const selected =
                              draft.identity.profileType === type.id;
                            return (
                              <button
                                key={type.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  onDraftChange({
                                    ...draft,
                                    identity: {
                                      ...draft.identity,
                                      profileType: type.id,
                                      ageDeclared:
                                        type.id === "personne"
                                          ? draft.identity.ageDeclared
                                          : "",
                                    },
                                  })
                                }
                                className={cn(
                                  "px-4 py-2.5 text-sm rounded-full transition-colors cursor-pointer whitespace-nowrap",
                                  selected
                                    ? "bg-[#10241C] text-[#FBFBF9]"
                                    : "bg-[#E7ECE8] text-[#10241C] hover:bg-[#DAE3DC]",
                                )}
                              >
                                {type.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <TextField
                        id="identity-fullName"
                        label={profileNameLabel}
                        required
                        maxLength={160}
                        placeholder={profileNamePlaceholder}
                        value={draft.identity.fullName}
                        error={errors.fullName}
                        onChange={(e) => {
                          clearFieldError("fullName");
                          onDraftChange({
                            ...draft,
                            identity: {
                              ...draft.identity,
                              fullName: e.target.value,
                            },
                          });
                        }}
                      />

                      <TextField
                        id="identity-email"
                        type="email"
                        label="Adresse e-mail"
                        required
                        maxLength={254}
                        placeholder="vous@exemple.com"
                        value={draft.identity.email}
                        error={errors.email}
                        onChange={(e) => {
                          clearFieldError("email");
                          onDraftChange({
                            ...draft,
                            identity: {
                              ...draft.identity,
                              email: e.target.value,
                            },
                          });
                        }}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <TextField
                          id="identity-phone"
                          type="tel"
                          label="Téléphone"
                          maxLength={30}
                          placeholder="+243 ..."
                          value={draft.identity.phone}
                          onChange={(e) => {
                            clearFieldError("phone");
                            onDraftChange({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                phone: e.target.value,
                              },
                            });
                          }}
                          required={
                            draft.identity.preferredCommunication === "PHONE"
                          }
                          error={errors.phone}
                        />
                        {isPersonProfile ? (
                          <TextField
                            id="identity-age"
                            type="number"
                            min={16}
                            max={120}
                            maxLength={3}
                            label="Âge déclaré"
                            placeholder="Ex. 28"
                            value={draft.identity.ageDeclared}
                            error={errors.ageDeclared}
                            onChange={(e) => {
                              clearFieldError("ageDeclared");
                              onDraftChange({
                                ...draft,
                                identity: {
                                  ...draft.identity,
                                  ageDeclared: e.target.value,
                                },
                              });
                            }}
                          />
                        ) : null}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <TextField
                          id="identity-residence-city"
                          label="Ville ou pays de résidence"
                          required
                          maxLength={80}
                          placeholder="Ex. Kolwezi, Lubumbashi, Kinshasa..."
                          value={draft.identity.residenceCity}
                          error={errors.residenceCity}
                          helperText="Cette information est distincte du mode de collaboration choisi plus loin."
                          onChange={(e) => {
                            clearFieldError("residenceCity");
                            onDraftChange({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                residenceCity: e.target.value,
                              },
                            });
                          }}
                        />
                        <TextField
                          id="identity-current-role"
                          label="Fonction ou activité actuelle"
                          maxLength={120}
                          placeholder="Ex. Responsable RH, développeur indépendant..."
                          value={draft.identity.currentRole}
                          helperText="Facultatif, mais utile pour comprendre votre contexte actuel."
                          onChange={(e) =>
                            onDraftChange({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                currentRole: e.target.value,
                              },
                            })
                          }
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <SelectField
                          id="identity-preferred-communication"
                          label="Moyen de communication préféré"
                          required
                          placeholder="Choisir un canal"
                          value={draft.identity.preferredCommunication}
                          error={errors.preferredCommunication}
                          options={PREFERRED_COMMUNICATION_OPTIONS.map(
                            (option) => ({
                              value: option.value,
                              label: option.label,
                            }),
                          )}
                          onChange={(e) => {
                            clearFieldError("preferredCommunication");
                            onDraftChange({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                preferredCommunication: e.target
                                  .value as PreferredCommunication,
                              },
                            });
                          }}
                        />
                        <TextField
                          id="identity-organization"
                          label={organizationLabel}
                          required={!isPersonProfile}
                          maxLength={160}
                          placeholder={
                            isPersonProfile
                              ? "Entreprise ou structure associée"
                              : "Nom de la structure"
                          }
                          value={draft.identity.organization}
                          error={errors.organization}
                          onChange={(e) => {
                            clearFieldError("organization");
                            onDraftChange({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                organization: e.target.value,
                              },
                            });
                          }}
                        />
                      </div>

                      {draft.identity.preferredCommunication === "TELEGRAM" && (
                        <TextField
                          id="identity-telegram-handle"
                          label="Identifiant Telegram"
                          required
                          placeholder="@votre_identifiant"
                          value={draft.identity.telegramHandle}
                          error={errors.telegramHandle}
                          helperText="Indiquez votre identifiant public, sans partager votre mot de passe."
                          onChange={(e) => {
                            clearFieldError("telegramHandle");
                            onDraftChange({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                telegramHandle: e.target.value,
                              },
                            });
                          }}
                        />
                      )}

                      {!isPersonProfile && (
                        <TextField
                          id="identity-representative-role"
                          label={
                            draft.identity.profileType === "collectif"
                              ? "Rôle du référent dans le collectif"
                              : "Fonction du représentant"
                          }
                          required
                          maxLength={160}
                          placeholder={
                            draft.identity.profileType === "collectif"
                              ? "Ex. Coordinateur, membre fondateur..."
                              : "Ex. Directrice générale, Responsable technique..."
                          }
                          value={draft.identity.representativeRole}
                          error={errors.representativeRole}
                          onChange={(e) => {
                            clearFieldError("representativeRole");
                            onDraftChange({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                representativeRole: e.target.value,
                              },
                            });
                          }}
                        />
                      )}

                      <TextField
                        id="identity-link"
                        type="url"
                        label="Lien professionnel ou site web"
                        maxLength={500}
                        placeholder="https://"
                        value={draft.identity.websiteOrLinkedIn}
                        error={errors.websiteOrLinkedIn}
                        onChange={(e) => {
                          clearFieldError("websiteOrLinkedIn");
                          onDraftChange({
                            ...draft,
                            identity: {
                              ...draft.identity,
                              websiteOrLinkedIn: e.target.value,
                            },
                          });
                        }}
                      />
                    </div>
                  )}

                  {/* ÉTAPE 2 — DOMAINES ET MODALITÉS */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <SelectField
                        id="collab-primary-domain"
                        label={
                          isTargetedApplication
                            ? "Besoin ou domaine ciblé"
                            : "Expertise ou contribution proposée"
                        }
                        required
                        placeholder={
                          isTargetedApplication
                            ? "Sélectionner un besoin ciblé"
                            : "Sélectionner une expertise"
                        }
                        value={
                          isTargetedApplication
                            ? draft.collaboration.targetNeedId
                            : draft.collaboration.spontaneousExpertise
                        }
                        error={
                          errors.primaryDomain ?? errors.spontaneousExpertise
                        }
                        options={
                          isTargetedApplication
                            ? CONTRIBUTION_DOMAINS.map((d) => ({
                                value: d.id,
                                label: d.title,
                              }))
                            : SPONTANEOUS_EXPERTISES.map((item) => ({
                                value: item.id,
                                label: item.label,
                              }))
                        }
                        onChange={(e) => {
                          clearFieldError("primaryDomain");
                          clearFieldError("spontaneousExpertise");
                          const nextValue = e.target.value;
                          onDraftChange({
                            ...draft,
                            collaboration: {
                              ...draft.collaboration,
                              targetNeedId: isTargetedApplication
                                ? (nextValue as ContributionDomainId | "")
                                : draft.collaboration.targetNeedId,
                              spontaneousExpertise: isTargetedApplication
                                ? draft.collaboration.spontaneousExpertise
                                : (nextValue as typeof draft.collaboration.spontaneousExpertise),
                              secondaryNeedId: isTargetedApplication
                                ? draft.collaboration.secondaryNeedId ===
                                  nextValue
                                  ? ""
                                  : draft.collaboration.secondaryNeedId
                                : "",
                            },
                          });
                        }}
                      />

                      {!isTargetedApplication && (
                        <TextAreaField
                          id="collab-expertise-details"
                          label="Précisions sur l’expertise ou la contribution"
                          required={isOtherTransversalExpertise}
                          rows={4}
                          maxChars={1200}
                          currentLength={
                            draft.collaboration.expertiseDetails.length
                          }
                          helperText={
                            isOtherTransversalExpertise
                              ? "Décrivez précisément votre domaine, vos compétences mobilisables et les besoins auxquels vous pouvez répondre."
                              : "Facultatif pour préciser votre spécialité, votre expérience ou le type de besoin auquel vous pouvez répondre."
                          }
                          placeholder="Ex. Je peux accompagner la structuration RH, formaliser des processus de recrutement et former les référents..."
                          value={draft.collaboration.expertiseDetails}
                          error={errors.expertiseDetails}
                          onChange={(e) => {
                            clearFieldError("expertiseDetails");
                            onDraftChange({
                              ...draft,
                              collaboration: {
                                ...draft.collaboration,
                                expertiseDetails: e.target.value,
                              },
                            });
                          }}
                        />
                      )}

                      {isTargetedApplication && (
                        <SelectField
                          id="collab-secondary-domain"
                          label="Domaine secondaire (facultatif)"
                          placeholder="Aucun domaine secondaire"
                          value={draft.collaboration.secondaryNeedId}
                          options={CONTRIBUTION_DOMAINS.filter(
                            (d) => d.id !== draft.collaboration.targetNeedId,
                          ).map((d) => ({
                            value: d.id,
                            label: d.title,
                          }))}
                          onChange={(e) =>
                            onDraftChange({
                              ...draft,
                              collaboration: {
                                ...draft.collaboration,
                                secondaryNeedId: e.target.value as
                                  ContributionDomainId | "",
                              },
                            })
                          }
                        />
                      )}

                      {!isTargetedApplication && (
                        <p className="rounded-2xl bg-[#F3F7F4] px-4 py-3 text-sm text-[#53665C]">
                          Cette expertise décrit votre orientation. Elle ne
                          signifie pas qu’un besoin ciblé est actuellement
                          ouvert dans ce domaine.
                        </p>
                      )}

                      <div className="space-y-2.5">
                        <span className="text-sm font-medium text-[#10241C] block">
                          Ville ou mode de collaboration{" "}
                          <span className="text-[#D63B1E]">*</span>
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {COLLABORATION_MODES.map((mode) => {
                            const selected =
                              draft.collaboration.collaborationMode === mode.id;
                            return (
                              <button
                                key={mode.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  clearFieldError("collaborationMode");
                                  onDraftChange({
                                    ...draft,
                                    collaboration: {
                                      ...draft.collaboration,
                                      collaborationMode:
                                        mode.id as CollaborationMode,
                                    },
                                  });
                                }}
                                className={cn(
                                  "px-4 py-2.5 text-sm rounded-full transition-colors cursor-pointer whitespace-nowrap",
                                  selected
                                    ? "bg-[#10241C] text-[#FBFBF9]"
                                    : "bg-[#E7ECE8] text-[#10241C] hover:bg-[#DAE3DC]",
                                )}
                              >
                                {mode.label}
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-xs text-[#555F5A]">
                          Kolwezi et Lubumbashi sont les deux points d’ancrage
                          prioritaires, à égalité. L’hybride ou le distanciel
                          dépendent du profil, du rôle et du contexte.
                        </p>
                        {errors.collaborationMode && (
                          <p
                            role="alert"
                            className="text-xs font-medium text-[#B83017]"
                          >
                            {errors.collaborationMode}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <SelectField
                          id="collab-level"
                          label="Niveau déclaré"
                          required
                          placeholder="Sélectionner votre niveau"
                          value={draft.collaboration.declaredLevel}
                          error={errors.declaredLevel}
                          options={DECLARED_LEVEL_OPTIONS.map((level) => ({
                            value: level,
                            label: level,
                          }))}
                          onChange={(e) => {
                            clearFieldError("declaredLevel");
                            onDraftChange({
                              ...draft,
                              collaboration: {
                                ...draft.collaboration,
                                declaredLevel: e.target.value,
                              },
                            });
                          }}
                        />

                        <SelectField
                          id="collab-availability"
                          label="Disponibilité"
                          required
                          placeholder="Préciser votre disponibilité"
                          value={draft.collaboration.availabilityWindow}
                          error={errors.availabilityWindow}
                          options={AVAILABILITY_OPTIONS.map((opt) => ({
                            value: opt,
                            label: opt,
                          }))}
                          onChange={(e) => {
                            clearFieldError("availabilityWindow");
                            onDraftChange({
                              ...draft,
                              collaboration: {
                                ...draft.collaboration,
                                availabilityWindow: e.target.value,
                              },
                            });
                          }}
                        />

                        <SelectField
                          id="collab-type"
                          label="Type de contribution"
                          required
                          placeholder="Sélectionner un type"
                          value={draft.collaboration.contributionType}
                          error={errors.contributionType}
                          options={CONTRIBUTION_TYPES.map((t) => ({
                            value: t.id,
                            label: t.label,
                          }))}
                          onChange={(e) => {
                            clearFieldError("contributionType");
                            onDraftChange({
                              ...draft,
                              collaboration: {
                                ...draft.collaboration,
                                contributionType: e.target
                                  .value as ContributionTypeOption,
                              },
                            });
                          }}
                        />

                        <TextAreaField
                          id="collab-availability-details"
                          label="Précisions sur votre disponibilité"
                          className="sm:col-span-2"
                          rows={3}
                          maxChars={600}
                          currentLength={
                            draft.collaboration.availabilityDetails.length
                          }
                          helperText="Facultatif : indiquez votre volume de temps, une date de début possible ou vos contraintes principales."
                          placeholder="Ex. Disponible deux jours par semaine à partir du mois prochain, avec davantage de temps pour une mission ponctuelle."
                          value={draft.collaboration.availabilityDetails}
                          error={errors.availabilityDetails}
                          onChange={(e) =>
                            onDraftChange({
                              ...draft,
                              collaboration: {
                                ...draft.collaboration,
                                availabilityDetails: e.target.value,
                              },
                            })
                          }
                        />
                      </div>

                      <TextField
                        id="collab-languages"
                        label="Langues de travail"
                        maxLength={300}
                        placeholder="Français, Anglais, Swahili..."
                        value={draft.collaboration.workLanguages}
                        onChange={(e) =>
                          onDraftChange({
                            ...draft,
                            collaboration: {
                              ...draft.collaboration,
                              workLanguages: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  )}

                  {/* ÉTAPE 3 — PRÉSENTATION ET ATTENTES */}
                  {currentStep === 3 && (
                    <div className="space-y-5">
                      <TextField
                        id="proposal-title"
                        label="Intitulé de votre candidature"
                        required
                        maxLength={160}
                        placeholder="Sujet ou domaine de contribution proposé"
                        value={draft.proposal.title}
                        error={errors.title}
                        onChange={(e) => {
                          clearFieldError("title");
                          onDraftChange({
                            ...draft,
                            proposal: {
                              ...draft.proposal,
                              title: e.target.value,
                            },
                          });
                        }}
                      />

                      <TextAreaField
                        id="proposal-presentation"
                        label="Présentation"
                        required
                        rows={5}
                        maxChars={1500}
                        currentLength={draft.proposal.presentation.length}
                        placeholder="Présentez votre parcours, vos compétences clés et ce que vous souhaitez proposer..."
                        value={draft.proposal.presentation}
                        error={errors.presentation}
                        onChange={(e) => {
                          clearFieldError("presentation");
                          onDraftChange({
                            ...draft,
                            proposal: {
                              ...draft.proposal,
                              presentation: e.target.value,
                            },
                          });
                        }}
                      />

                      <TextAreaField
                        id="proposal-expectations"
                        label="Vos attentes"
                        required
                        rows={3}
                        maxChars={900}
                        currentLength={draft.proposal.expectations.length}
                        placeholder="Précisez vos attentes quant au rôle, aux modalités de collaboration et aux points à clarifier..."
                        value={draft.proposal.expectations}
                        error={errors.expectations}
                        onChange={(e) => {
                          clearFieldError("expectations");
                          onDraftChange({
                            ...draft,
                            proposal: {
                              ...draft.proposal,
                              expectations: e.target.value,
                            },
                          });
                        }}
                      />

                      <TextAreaField
                        id="proposal-ai-use"
                        label="Déclaration d’usage de l’IA"
                        required
                        rows={3}
                        maxChars={600}
                        currentLength={draft.proposal.aiUseDeclaration.length}
                        placeholder="Exemple : aucun outil d’IA utilisé, ou précisez les outils utilisés et la manière dont vous avez vérifié le résultat."
                        value={draft.proposal.aiUseDeclaration}
                        error={errors.aiUseDeclaration}
                        onChange={(e) => {
                          clearFieldError("aiUseDeclaration");
                          onDraftChange({
                            ...draft,
                            proposal: {
                              ...draft.proposal,
                              aiUseDeclaration: e.target.value,
                            },
                          });
                        }}
                      />

                      <TextAreaField
                        id="proposal-links"
                        label="Liens de projets ou portfolio en ligne"
                        rows={2}
                        maxChars={1000}
                        currentLength={draft.proposal.projectLinks.length}
                        helperText="Vous pouvez saisir plusieurs liens, séparés par des virgules ou des retours à la ligne."
                        placeholder="https://exemple.com/projet\nhttps://linkedin.com/in/..."
                        value={draft.proposal.projectLinks}
                        error={errors.projectLinks}
                        onChange={(e) => {
                          clearFieldError("projectLinks");
                          onDraftChange({
                            ...draft,
                            proposal: {
                              ...draft.proposal,
                              projectLinks: e.target.value,
                            },
                          });
                        }}
                      />

                      <div className="pt-4 border-t border-[#E2E5E1] space-y-3.5">
                        <CheckboxField
                          id="consent-accuracy"
                          checked={draft.proposal.consentAccuracy}
                          onChange={(checked) => {
                            clearFieldError("consentAccuracy");
                            onDraftChange({
                              ...draft,
                              proposal: {
                                ...draft.proposal,
                                consentAccuracy: checked,
                              },
                            });
                          }}
                          error={errors.consentAccuracy}
                          label="Je confirme l’exactitude des informations transmises."
                        />

                        <CheckboxField
                          id="acknowledge-non-salary"
                          checked={draft.proposal.acknowledgeNonSalary}
                          onChange={(checked) => {
                            clearFieldError("acknowledgeNonSalary");
                            onDraftChange({
                              ...draft,
                              proposal: {
                                ...draft.proposal,
                                acknowledgeNonSalary: checked,
                              },
                            });
                          }}
                          error={errors.acknowledgeNonSalary}
                          label="Je comprends que le dépôt de ma candidature ouvre un parcours d’étude et ne vaut pas engagement automatique. Toute mission ou contribution substantielle fera l’objet d’un accord préalable précisant notamment le rôle, la durée, les livrables et la rémunération ou contrepartie."
                        />

                        <CheckboxField
                          id="consent-processing"
                          checked={draft.proposal.consentProcessing}
                          onChange={(checked) => {
                            clearFieldError("consentProcessing");
                            onDraftChange({
                              ...draft,
                              proposal: {
                                ...draft.proposal,
                                consentProcessing: checked,
                              },
                            });
                          }}
                          error={errors.consentProcessing}
                          label={
                            <>
                              J’accepte que mes coordonnées et documents soient
                              traités pour l’étude de ma candidature selon la{" "}
                              <a
                                href="/confidentialite"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-[#245E3B] underline underline-offset-2"
                              >
                                politique de confidentialité
                              </a>
                              .
                            </>
                          }
                        />

                        <CheckboxField
                          id="consent-contact"
                          checked={draft.proposal.consentContact}
                          onChange={(checked) => {
                            clearFieldError("consentContact");
                            onDraftChange({
                              ...draft,
                              proposal: {
                                ...draft.proposal,
                                consentContact: checked,
                              },
                            });
                          }}
                          error={errors.consentContact}
                          label="J’accepte que MonarQue Group conserve mon dossier afin de pouvoir me recontacter ultérieurement si une opportunité correspond à mon profil."
                        />

                        <CheckboxField
                          id="consent-collaboration"
                          checked={draft.proposal.consentCollaboration}
                          onChange={(checked) => {
                            clearFieldError("consentCollaboration");
                            onDraftChange({
                              ...draft,
                              proposal: {
                                ...draft.proposal,
                                consentCollaboration: checked,
                              },
                            });
                          }}
                          error={errors.consentCollaboration}
                          label={
                            <>
                              J’ai lu et j’accepte les{" "}
                              <a
                                href="/conditions-collaboration"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-[#245E3B] underline underline-offset-2"
                              >
                                conditions de collaboration
                              </a>
                              .
                            </>
                          }
                        />

                        <CheckboxField
                          id="consent-ai-policy"
                          checked={draft.proposal.consentAiPolicy}
                          onChange={(checked) => {
                            clearFieldError("consentAiPolicy");
                            onDraftChange({
                              ...draft,
                              proposal: {
                                ...draft.proposal,
                                consentAiPolicy: checked,
                              },
                            });
                          }}
                          error={errors.consentAiPolicy}
                          label={
                            <>
                              J’ai lu et j’accepte les{" "}
                              <a
                                href="/utilisation-ia"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-[#245E3B] underline underline-offset-2"
                              >
                                règles d’utilisation de l’IA
                              </a>
                              .
                            </>
                          }
                        />

                        <p className="text-xs text-[#555F5A] leading-relaxed">
                          Avant l’envoi, consultez les{" "}
                          <a
                            href="/conditions-collaboration"
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-[#245E3B] underline underline-offset-2 hover:text-[#10241C]"
                          >
                            conditions de collaboration
                          </a>{" "}
                          et les{" "}
                          <a
                            href="/utilisation-ia"
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-[#245E3B] underline underline-offset-2 hover:text-[#10241C]"
                          >
                            règles d’utilisation de l’IA
                          </a>
                          .
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ÉTAPE 4 — PIÈCES JOINTES CONDITIONNELLES */}
                  {currentStep === 4 && (
                    <div className="space-y-5">
                      <Alert
                        variant="info"
                        title="Pièces adaptées à votre domaine"
                      >
                        Les catégories recommandées pour votre orientation sont{" "}
                        <strong>
                          {isTargetedApplication
                            ? (selectedPrimaryDomain?.title ??
                              "votre domaine ciblé")
                            : (selectedSpontaneousExpertise?.label ??
                              "votre expertise")}
                        </strong>{" "}
                        sont mises en avant en premier. Aucun document d’exemple
                        n’est pré-chargé.
                      </Alert>

                      <FileUploader
                        documents={draft.documents}
                        profileType={draft.identity.profileType}
                        targetNeedId={draft.collaboration.targetNeedId}
                        secondaryNeedId={draft.collaboration.secondaryNeedId}
                        expertiseFamily={
                          draft.collaboration.applicationKind === "ciblee"
                            ? draft.collaboration.targetNeedId
                            : draft.collaboration.spontaneousExpertise
                        }
                        onChange={handleDocumentsChange}
                        slotErrors={docErrors}
                      />
                      <p className="text-xs leading-relaxed text-[#555F5A]">
                        Les pièces sélectionnées sont préparées dans votre
                        navigateur puis transmises de façon sécurisée au moment
                        de l’envoi final. Si une pièce est refusée, le motif
                        sera affiché sans effacer votre dossier.
                      </p>
                    </div>
                  )}

                  {/* Navigation Desktop */}
                  <div className="hidden lg:flex items-center justify-between gap-4 pt-6 border-t border-[#E2E5E1]">
                    {currentStep > 1 ? (
                      <Button
                        variant="secondary"
                        size="md"
                        leftIcon={
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        }
                        onClick={handlePrev}
                        disabled={isSubmitting}
                      >
                        Précédent
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="md"
                        onClick={onCancelToHome}
                      >
                        Annuler
                      </Button>
                    )}

                    {currentStep < 4 ? (
                      <Button
                        variant="primary"
                        size="lg"
                        showArrowBadge
                        onClick={handleNext}
                      >
                        Continuer
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="lg"
                        loading={isSubmitting}
                        showArrowBadge
                        onClick={handleSubmit}
                      >
                        Déposer ma candidature
                      </Button>
                    )}
                  </div>

                  <p className="text-xs text-[#555F5A]">
                    Les coordonnées et documents servent à l’étude de la
                    candidature et sont accessibles uniquement aux membres
                    habilités.
                  </p>
                </EditorialCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Barre mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FBFBF9]/95 backdrop-blur-md border-t border-[#E2E5E1] px-4 py-3 flex items-center justify-between gap-3">
        {currentStep > 1 ? (
          <Button
            variant="secondary"
            size="md"
            onClick={handlePrev}
            disabled={isSubmitting}
          >
            Précédent
          </Button>
        ) : (
          <Button variant="ghost" size="md" onClick={onCancelToHome}>
            Annuler
          </Button>
        )}

        {currentStep < 4 ? (
          <Button
            variant="primary"
            size="md"
            className="flex-1"
            showArrowBadge
            onClick={handleNext}
          >
            Continuer
          </Button>
        ) : (
          <Button
            variant="primary"
            size="md"
            className="flex-1"
            loading={isSubmitting}
            showArrowBadge
            onClick={handleSubmit}
          >
            Envoyer
          </Button>
        )}
      </div>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Supprimer ce brouillon ?"
        subtitle="Les informations saisies dans la session courante seront effacées."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmResetOpen(false)}
            >
              Conserver
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmReset}>
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#555F5A] leading-relaxed">
          En mode connecté à l’API, cette action supprime le brouillon côté
          serveur et invalide le cookie de session sécurisé.
        </p>
      </Modal>
    </div>
  );
}
