"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AlertTriangle, FileSearch, RefreshCw, Search } from "lucide-react";
import { SAMPLE_TRACKING_REFERENCES } from "@/data/mock-tracking";
import { BRAND_CONTACT, STATUS_META } from "@/data/portal-content";
import {
  getApplicationStatus,
  IS_MOCK_MODE,
} from "@/lib/api/monarque-portal-api";
import { ApiError, TrackingRecord } from "@/types/portal";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EditorialCard } from "@/components/ui/EditorialCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatusTimeline } from "@/components/ui/StatusTimeline";
import { CandidateAccessPanel } from "@/components/portal/CandidateAccessPanel";
import { cn } from "@/lib/utils";
import { trackAnalyticsEvent } from "@/lib/analytics";

export interface TrackingViewProps {
  initialReference?: string;
  onStartOrResumeApplication: () => void;
}

type SearchState = "idle" | "loading" | "success" | "not_found" | "error";

export function TrackingView({
  initialReference = "",
  onStartOrResumeApplication,
}: TrackingViewProps) {
  const [referenceInput, setReferenceInput] = useState(initialReference);
  const [searchState, setSearchState] = useState<SearchState>(
    initialReference ? "loading" : "idle",
  );
  const [record, setRecord] = useState<TrackingRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [inputError, setInputError] = useState<string>("");

  const runSearch = async (rawRef: string) => {
    const trimmed = rawRef.trim();
    if (!trimmed) {
      setInputError("Saisissez votre référence de dossier.");
      return;
    }

    setInputError("");
    setErrorMsg("");
    setSearchState("loading");
    setRecord(null);
    trackAnalyticsEvent("tracking_search_attempted");

    try {
      const result = await getApplicationStatus(trimmed);
      setRecord(result);
      setSearchState("success");
      trackAnalyticsEvent("tracking_search_succeeded");
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr?.code === "NOT_FOUND") {
        setSearchState("not_found");
      } else {
        setSearchState("error");
      }
      setErrorMsg(
        apiErr?.message ??
          "Une erreur est survenue lors de la consultation du dossier.",
      );
      trackAnalyticsEvent("tracking_search_failed", {
        reason: apiErr?.code === "NOT_FOUND" ? "not_found" : "request_error",
      });
    }
  };

  useEffect(() => {
    if (!initialReference) return;
    let active = true;

    getApplicationStatus(initialReference)
      .then((result) => {
        if (!active) return;
        setRecord(result);
        setSearchState("success");
        trackAnalyticsEvent("tracking_search_succeeded");
      })
      .catch((err) => {
        if (!active) return;
        const apiErr = err as ApiError;
        setSearchState(apiErr?.code === "NOT_FOUND" ? "not_found" : "error");
        setErrorMsg(
          apiErr?.message ??
            "Une erreur est survenue lors de la consultation du dossier.",
        );
        trackAnalyticsEvent("tracking_search_failed", {
          reason: apiErr?.code === "NOT_FOUND" ? "not_found" : "request_error",
        });
      });

    return () => {
      active = false;
    };
  }, [initialReference]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(referenceInput);
  };

  return (
    <div className="bg-[#FBFBF9] min-h-[calc(100vh-200px)]">
      <div className="mq-container py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
              Suivi public anonymisé
            </p>
            <h1 className="text-[2.35rem] sm:text-[3.15rem] font-normal leading-[1.06] tracking-[-0.032em] text-[#10241C]">
              Suivre mon dossier.
            </h1>
            <p className="text-[15.5px] text-[#555F5A] leading-[1.65] max-w-md">
              Une référence permet de consulter l’avancement de votre
              candidature sans créer de compte, et sans exposer le nom,
              l’adresse e-mail ni le contenu des fichiers.
            </p>

            <div className="space-y-1 pt-2">
              <p className="text-lg font-normal text-[#10241C]">
                {BRAND_CONTACT.email}
              </p>
              <p className="text-sm text-[#555F5A]">{BRAND_CONTACT.location}</p>
            </div>

            <div className="pt-4">
              <div className="relative aspect-[4/3] w-full rounded-[24px] overflow-hidden bg-[#E8EFEA] hidden lg:block">
                <Image
                  src="/images/mq_ref_hero_duo_1798221496323.jpg"
                  alt="Consultation d’un dossier de collaboration"
                  fill
                  sizes="42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <EditorialCard padding="lg" className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-normal text-[#10241C] tracking-tight">
                  Rechercher une référence.
                </h2>
                <p className="text-sm text-[#555F5A]">
                  Renseignez la référence remise lors du dépôt de votre
                  candidature.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search
                      className="h-4.5 w-4.5 text-[#555F5A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="tracking-reference-input"
                      type="text"
                      value={referenceInput}
                      onChange={(e) => {
                        setReferenceInput(e.target.value.toUpperCase());
                        if (inputError) setInputError("");
                      }}
                      placeholder="Saisissez votre référence"
                      autoComplete="off"
                      spellCheck={false}
                      className={cn(
                        "w-full min-h-[52px] pl-11 pr-4 py-3 bg-[#FBFBF9] text-[#10241C] font-mono text-sm tracking-wide rounded-[14px] border transition-colors",
                        "placeholder:font-sans placeholder:tracking-normal placeholder:text-[#8A948E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20",
                        inputError
                          ? "border-[#D63B1E]"
                          : "border-[#DCE1DC] focus:border-[#10241C]",
                      )}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={searchState === "loading"}
                    showArrowBadge
                    className="sm:w-auto w-full"
                  >
                    Consulter
                  </Button>
                </div>

                {inputError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#B83017]"
                  >
                    {inputError}
                  </p>
                )}
              </form>

              {IS_MOCK_MODE && (
                <div className="pt-5 border-t border-[#E2E5E1] space-y-3">
                  <p className="text-xs text-[#555F5A]">
                    Mode démonstration — visualiser les 12 statuts métier
                    officiels (données anonymisées) :
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_TRACKING_REFERENCES.map((sample) => {
                      const isActive =
                        referenceInput.trim().toUpperCase() ===
                        sample.reference;
                      return (
                        <button
                          key={sample.reference}
                          type="button"
                          onClick={() => {
                            setReferenceInput(sample.reference);
                            void runSearch(sample.reference);
                          }}
                          className={cn(
                            "inline-flex items-center px-3 py-1.5 text-xs rounded-full transition-colors cursor-pointer",
                            isActive
                              ? "bg-[#10241C] text-[#FBFBF9]"
                              : "bg-[#E7ECE8] text-[#10241C] hover:bg-[#DAE3DC]",
                          )}
                        >
                          {sample.label}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        setReferenceInput("MQ-INCONNUE");
                        void runSearch("MQ-INCONNUE");
                      }}
                      className="inline-flex items-center px-3 py-1.5 text-xs rounded-full bg-[#EFECE2] text-[#10241C] hover:bg-[#E4DFD1] transition-colors cursor-pointer"
                    >
                      Dossier introuvable
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setReferenceInput("MQ-ERREUR");
                        void runSearch("MQ-ERREUR");
                      }}
                      className="inline-flex items-center px-3 py-1.5 text-xs rounded-full bg-[#FCEAE6] text-[#9B230E] hover:bg-[#FADAD4] transition-colors cursor-pointer"
                    >
                      Erreur réseau
                    </button>
                  </div>
                </div>
              )}
            </EditorialCard>

            {searchState === "idle" && (
              <EditorialCard
                tone="sage"
                padding="lg"
                className="text-center space-y-2.5"
              >
                <FileSearch
                  className="h-7 w-7 text-[#10241C] mx-auto"
                  aria-hidden="true"
                />
                <h3 className="text-lg font-medium text-[#10241C]">
                  Aucun dossier sélectionné
                </h3>
                <p className="text-sm text-[#555F5A] max-w-md mx-auto leading-relaxed">
                  Saisissez votre référence officielle pour consulter le statut
                  exact de votre candidature.
                </p>
              </EditorialCard>
            )}

            {searchState === "loading" && (
              <EditorialCard
                padding="lg"
                className="space-y-6"
                aria-live="polite"
                aria-busy="true"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[#E2E5E1] pb-5">
                  <div className="space-y-2.5 flex-1">
                    <div className="h-3.5 w-28 bg-[#E7ECE8] animate-pulse rounded-full" />
                    <div className="h-8 w-52 bg-[#E7ECE8] animate-pulse rounded-[10px]" />
                  </div>
                  <div className="h-8 w-32 bg-[#E7ECE8] animate-pulse rounded-full" />
                </div>
                <div className="space-y-4">
                  <div className="h-14 bg-[#E7ECE8] animate-pulse rounded-[16px]" />
                  <div className="h-14 bg-[#E7ECE8] animate-pulse rounded-[16px]" />
                </div>
              </EditorialCard>
            )}

            {searchState === "not_found" && (
              <Alert
                variant="warning"
                title="Dossier introuvable"
                action={
                  <Button
                    variant="primary"
                    size="sm"
                    showArrowBadge
                    onClick={onStartOrResumeApplication}
                  >
                    Déposer ma candidature
                  </Button>
                }
              >
                {errorMsg}
              </Alert>
            )}

            {searchState === "error" && (
              <Alert
                variant="error"
                title="Erreur de consultation"
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                    onClick={() => void runSearch(referenceInput)}
                  >
                    Réessayer
                  </Button>
                }
              >
                {errorMsg}
              </Alert>
            )}

            {searchState === "success" && record && (
              <div className="space-y-6">
                <EditorialCard padding="lg" className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E2E5E1]">
                    <div>
                      <p className="text-xs text-[#555F5A]">Référence</p>
                      <h3 className="font-mono text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight tabular-nums mt-1">
                        {record.reference}
                      </h3>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1.5">
                      <StatusBadge status={record.status} />
                      <p className="text-xs text-[#555F5A]">
                        {record.lastUpdatedAt}
                      </p>
                    </div>
                  </div>

                  <p className="text-[15px] text-[#10241C] leading-relaxed">
                    {record.summaryMessage}
                  </p>

                  {record.actionNotice && (
                    <Alert
                      variant={
                        record.status ===
                        "informations_complementaires_demandees"
                          ? "warning"
                          : "info"
                      }
                      title={record.actionNotice.title}
                      action={
                        <Button
                          variant="primary"
                          size="sm"
                          showArrowBadge
                          onClick={onStartOrResumeApplication}
                        >
                          {record.actionNotice.ctaLabel}
                        </Button>
                      }
                    >
                      {record.actionNotice.detail}
                    </Alert>
                  )}

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-[#E2E5E1]">
                    <div>
                      <dt className="text-xs text-[#555F5A]">
                        Type de candidature
                      </dt>
                      <dd className="text-sm font-medium text-[#10241C] mt-1">
                        {record.applicationKindLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#555F5A]">Ville ou mode</dt>
                      <dd className="text-sm font-medium text-[#10241C] mt-1">
                        {record.collaborationModeLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#555F5A]">
                        Domaine principal
                      </dt>
                      <dd className="text-sm font-medium text-[#10241C] mt-1">
                        {record.primaryDomainLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#555F5A]">
                        Pièces enregistrées
                      </dt>
                      <dd className="text-sm font-medium text-[#10241C] mt-1 font-mono tabular-nums">
                        {record.documentCount} fichier
                        {record.documentCount > 1 ? "s" : ""}
                      </dd>
                    </div>
                  </dl>
                </EditorialCard>

                <CandidateAccessPanel reference={record.reference} />

                <EditorialCard tone="sage" padding="lg">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 mb-7 border-b border-[#10241C]/10">
                    <h3 className="text-xl font-normal text-[#10241C] tracking-tight">
                      Avancement du dossier
                    </h3>
                    <p className="text-xs text-[#555F5A]">
                      Statut :{" "}
                      <span className="font-medium text-[#10241C]">
                        {STATUS_META[record.status].label}
                      </span>
                    </p>
                  </div>
                  <StatusTimeline steps={record.timeline} />
                </EditorialCard>

                <div className="flex items-start gap-2.5 text-xs text-[#555F5A] px-2">
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    Les coordonnées et documents servent uniquement à l’étude de
                    la candidature et sont traités selon la politique de
                    confidentialité. Ce suivi public n’expose jamais le nom,
                    l’adresse e-mail ni le contenu des fichiers.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
