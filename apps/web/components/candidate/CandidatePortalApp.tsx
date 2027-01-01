"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Home, LogOut, Menu, User, X } from "lucide-react";
import { CandidateAccessView } from "@/components/candidate/CandidateAccessView";
import { CandidateDashboardView } from "@/components/candidate/CandidateDashboardView";
import {
  DemoStateBar,
  PrivateApiErrorState,
  PrivateEmptyState,
  PrivateLoadingSkeleton,
  PrivateNetworkErrorState,
  PrivateNotFoundState,
  PrivateSessionExpiredState,
} from "@/components/private/StatePanels";
import { MonarqueLogo } from "@/components/ui/MonarqueLogo";
import {
  IS_CANDIDATE_MOCK_MODE,
  fetchCandidateDossier,
  logoutCandidate,
  markCandidateMessageRead,
  requestCandidateAccessCode,
  revokeCandidateContactConsent,
  resetCandidateDemoState,
  saveCandidateInformationDraft,
  submitCandidateInformationResponse,
  submitCandidateEvaluation,
  submitCandidatePrivacyRequest,
  uploadCandidateInformationFile,
  updateCandidateProfile,
  verifyCandidateAccessCode,
} from "@/lib/api/candidate-portal-api";
import {
  CandidateApiError,
  CandidateDossier,
  CandidateEditableProfile,
  CandidatePreviewState,
} from "@/types/candidate";

const PREVIEW_OPTIONS: { value: CandidatePreviewState; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "loading", label: "Chargement" },
  { value: "empty", label: "Dossier vide" },
  { value: "network_error", label: "Erreur réseau" },
  { value: "api_error", label: "Erreur API" },
  { value: "session_expired", label: "Session expirée" },
  { value: "invalid_code", label: "Code invalide" },
  { value: "not_found", label: "Introuvable (404)" },
];

export function CandidatePortalApp() {
  const [dossier, setDossier] = useState<CandidateDossier | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [loadError, setLoadError] = useState<CandidateApiError | null>(null);
  const [previewState, setPreviewState] =
    useState<CandidatePreviewState>("normal");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function hydrateSession() {
    setIsInitializing(true);
    setLoadError(null);
    try {
      const current = await fetchCandidateDossier();
      setDossier(current);
    } catch (err) {
      const apiErr = err as CandidateApiError;
      setLoadError({
        code: apiErr?.code ?? "API_ERROR",
        message:
          apiErr?.message ?? "Impossible de vérifier votre session candidat.",
      });
    } finally {
      setIsInitializing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetchCandidateDossier()
      .then((current) => {
        if (!cancelled) {
          setDossier(current);
          setLoadError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const apiErr = err as CandidateApiError;
          setLoadError({
            code: apiErr?.code ?? "API_ERROR",
            message:
              apiErr?.message ??
              "Impossible de vérifier votre session candidat.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsInitializing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRequestCode(reference: string, email: string) {
    return requestCandidateAccessCode({ reference, email });
  }

  async function handleVerifyCode(
    reference: string,
    email: string,
    code: string,
  ) {
    const loaded = await verifyCandidateAccessCode({ reference, email, code });
    setDossier(loaded);
    setPreviewState("normal");
  }

  async function handleUpdateProfile(profile: CandidateEditableProfile) {
    const updated = await updateCandidateProfile(profile);
    setDossier(updated);
  }

  async function handleMarkMessageRead(_messageId: string) {
    const updated = await markCandidateMessageRead();
    setDossier(updated);
  }

  async function handleSubmitEvaluation(
    evaluationId: string,
    payload: { link: string; note: string },
  ) {
    const updated = await submitCandidateEvaluation(evaluationId, payload);
    setDossier(updated);
  }

  async function handlePrivacyRequest(
    type: "retrait" | "suppression",
    reason: string,
  ) {
    const updated = await submitCandidatePrivacyRequest(type, reason);
    setDossier(updated);
  }

  async function handleRevokeContactConsent() {
    const updated = await revokeCandidateContactConsent();
    setDossier(updated);
  }

  async function handleSaveInformationDraft(
    requestId: string,
    payload: {
      answers: Record<string, unknown>;
      fileIds?: Record<string, string[]>;
    },
  ) {
    setDossier(await saveCandidateInformationDraft(requestId, payload));
  }

  async function handleSubmitInformationResponse(
    requestId: string,
    payload: {
      answers: Record<string, unknown>;
      fileIds?: Record<string, string[]>;
    },
  ) {
    setDossier(await submitCandidateInformationResponse(requestId, payload));
  }

  async function handleUploadInformationFile(
    requestId: string,
    itemKey: string,
    file: File,
    category: import("@/src/lib/api/contracts").CandidateFileCategory,
  ) {
    const updated = await uploadCandidateInformationFile(
      requestId,
      itemKey,
      file,
      category,
    );
    setDossier(updated);
    return updated.informationRequests;
  }

  async function handleLogout() {
    await logoutCandidate();
    setDossier(null);
    setMobileMenuOpen(false);
    setPreviewState("normal");
  }

  function handleResetDemo() {
    resetCandidateDemoState();
    setDossier(null);
    setLoadError(null);
    setPreviewState("normal");
  }

  function renderMainContent() {
    if (
      isInitializing ||
      (IS_CANDIDATE_MOCK_MODE && previewState === "loading")
    ) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <PrivateLoadingSkeleton variant="dashboard" />
        </div>
      );
    }

    if (IS_CANDIDATE_MOCK_MODE && previewState === "network_error") {
      return (
        <div className="px-4 py-14">
          <PrivateNetworkErrorState onRetry={() => setPreviewState("normal")} />
        </div>
      );
    }

    if (IS_CANDIDATE_MOCK_MODE && previewState === "api_error") {
      return (
        <div className="px-4 py-14">
          <PrivateApiErrorState onRetry={() => setPreviewState("normal")} />
        </div>
      );
    }

    if (IS_CANDIDATE_MOCK_MODE && previewState === "session_expired") {
      return (
        <div className="px-4 py-14">
          <PrivateSessionExpiredState
            description="Votre session candidat a expiré. Demandez un nouveau code par e-mail pour rouvrir votre espace."
            actionLabel="Demander un nouveau code"
            onReconnect={() => {
              setDossier(null);
              setPreviewState("normal");
            }}
          />
        </div>
      );
    }

    if (IS_CANDIDATE_MOCK_MODE && previewState === "not_found") {
      return (
        <div className="px-4 py-14">
          <PrivateNotFoundState
            title="Dossier introuvable"
            description="Aucune candidature ne correspond à cette référence ou à cette adresse e-mail."
            actionLabel="Revenir à l’identification"
            onAction={() => {
              setDossier(null);
              setPreviewState("normal");
            }}
          />
        </div>
      );
    }

    if (IS_CANDIDATE_MOCK_MODE && previewState === "empty") {
      return (
        <div className="px-4 py-14">
          <PrivateEmptyState
            title="Aucun élément publié pour le moment"
            description="Votre dossier est enregistré, mais aucun message officiel, document ou évaluation n’est encore affiché."
            actionLabel="Revenir à l’affichage normal"
            onAction={() => setPreviewState("normal")}
          />
        </div>
      );
    }

    if (IS_CANDIDATE_MOCK_MODE && previewState === "invalid_code") {
      return (
        <CandidateAccessView
          key="preview-invalid-code"
          isMockMode={IS_CANDIDATE_MOCK_MODE}
          initialStage="verify"
          initialError={{
            code: "INVALID_CODE",
            message:
              "Le code de vérification saisi est invalide ou a expiré. Vérifiez le dernier e-mail reçu ou demandez un nouveau code.",
          }}
          onRequestCode={handleRequestCode}
          onVerifyCode={handleVerifyCode}
        />
      );
    }

    if (loadError) {
      return (
        <div className="px-4 py-14">
          {loadError.code === "NETWORK_ERROR" ? (
            <PrivateNetworkErrorState
              message={loadError.message}
              onRetry={() => void hydrateSession()}
            />
          ) : (
            <PrivateApiErrorState
              message={loadError.message}
              onRetry={() => void hydrateSession()}
            />
          )}
        </div>
      );
    }

    if (!dossier) {
      return (
        <CandidateAccessView
          isMockMode={IS_CANDIDATE_MOCK_MODE}
          onRequestCode={handleRequestCode}
          onVerifyCode={handleVerifyCode}
        />
      );
    }

    return (
      <CandidateDashboardView
        dossier={dossier}
        onUpdateProfile={handleUpdateProfile}
        onMarkMessageRead={handleMarkMessageRead}
        onSubmitEvaluation={handleSubmitEvaluation}
        onPrivacyRequest={handlePrivacyRequest}
        onRevokeContactConsent={handleRevokeContactConsent}
        onSaveInformationDraft={handleSaveInformationDraft}
        onSubmitInformationResponse={handleSubmitInformationResponse}
        onUploadInformationFile={handleUploadInformationFile}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBF9] text-[#10241C] overflow-x-hidden">
      {/* En-tête vert forêt de l'espace candidat */}
      <header className="bg-[#10241C] text-[#FBFBF9] relative overflow-hidden">
        {/* Accent géométrique inspiré des couleurs MonarQue Group (bords subtils) */}
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute right-0 top-0 bottom-0 w-24 opacity-90"
          style={{
            background:
              "repeating-linear-gradient(-45deg, #FF8D00 0 12px, #D63B1E 12px 24px, #10241C 24px 36px, #FFD700 36px 42px)",
            clipPath: "polygon(42% 0, 100% 0, 100% 100%, 0% 100%)",
          }}
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="shrink-0"
              aria-label="MonarQue Group — Accueil"
            >
              <MonarqueLogo variant="light" markSize={32} />
            </Link>
            <span
              className="hidden md:inline-block h-6 w-px bg-[#FBFBF9]/25"
              aria-hidden="true"
            />
            <span className="hidden md:inline-block text-sm font-medium text-[#FBFBF9] whitespace-nowrap">
              Mon espace candidat
            </span>
          </div>

          {/* Navigation desktop */}
          <nav
            aria-label="Navigation de l’espace candidat"
            className="hidden sm:flex items-center gap-2 sm:pr-14"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm text-[#DCE4DE] hover:text-white hover:bg-white/10 transition-colors"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Accueil</span>
            </Link>

            {dossier && (
              <>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm text-white">
                  <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="max-w-[160px] truncate">
                    {dossier.fullName}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm text-[#DCE4DE] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Déconnexion</span>
                </button>
              </>
            )}
          </nav>

          {/* Bouton mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Menu mobile */}
        {mobileMenuOpen && (
          <div className="sm:hidden relative z-10 border-t border-white/10 bg-[#0D1E17] px-4 py-4 space-y-2">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-sm text-[#DCE4DE] hover:bg-white/10"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Retour à l’accueil</span>
            </Link>
            {dossier && (
              <>
                <div className="flex items-center gap-2.5 px-3 py-2 text-sm text-white">
                  <User className="h-4 w-4" aria-hidden="true" />
                  <span>{dossier.fullName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="w-full flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-sm text-[#FFD0C8] hover:bg-white/10 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Déconnexion</span>
                </button>
              </>
            )}
          </div>
        )}
      </header>

      {IS_CANDIDATE_MOCK_MODE && (
        <DemoStateBar
          value={previewState}
          onChange={setPreviewState}
          options={PREVIEW_OPTIONS}
          onReset={handleResetDemo}
        />
      )}

      <main className="flex-1">{renderMainContent()}</main>

      {/* Frise inférieure inspirée de la maquette candidat */}
      <div
        aria-hidden="true"
        className="h-2.5 w-full mt-10"
        style={{
          background:
            "repeating-linear-gradient(90deg, #10241C 0 40px, #4E8A35 40px 68px, #FF8D00 68px 104px, #FFD700 104px 124px, #D63B1E 124px 156px)",
        }}
      />
    </div>
  );
}
