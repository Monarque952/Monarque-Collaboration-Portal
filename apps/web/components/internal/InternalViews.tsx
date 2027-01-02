"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Mail,
  RefreshCw,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  formatBytes,
  getDocumentCategoryLabel,
  getDomainShortLabel,
  getModeLabel,
  sanitizeExternalUrl,
} from "@/lib/private-utils";
import {
  InternalApplicationDetail,
  InternalDashboardKpis,
  InternalRetentionCandidate,
  InternalIntegrationError,
} from "@/types/internal";
import { cn } from "@/lib/utils";

export function InternalOverviewView({
  kpis,
  errors,
  onNavigateCandidatures,
  onNavigateErrors,
}: {
  kpis: InternalDashboardKpis;
  errors: InternalIntegrationError[];
  onNavigateCandidatures: () => void;
  onNavigateErrors: () => void;
}) {
  const maxDomainCount = Math.max(1, ...kpis.byDomain.map((d) => d.count));
  const pendingErrors = errors.filter((e) => e.status === "a_traiter");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight">
          Tableau de bord
        </h1>
        <p className="text-sm text-[#555F5A] mt-1">
          Vue synthétique de l’instruction des candidatures de collaboration
          MonarQue Group.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-[20px] bg-[#DDE9E1] p-5">
          <p className="text-3xl font-semibold font-mono tabular-nums text-[#10241C]">
            {kpis.total}
          </p>
          <p className="text-xs font-medium text-[#35443C] mt-1.5">
            Candidatures
          </p>
        </div>
        <div className="rounded-[20px] bg-white border border-[#E2E5E1] p-5">
          <p className="text-3xl font-semibold font-mono tabular-nums text-[#10241C]">
            {kpis.enAnalyse}
          </p>
          <p className="text-xs font-medium text-[#555F5A] mt-1.5">
            Reçues / en analyse
          </p>
        </div>
        <div className="rounded-[20px] bg-white border border-[#E2E5E1] p-5">
          <p className="text-3xl font-semibold font-mono tabular-nums text-[#2B5816]">
            {kpis.preselectionnees}
          </p>
          <p className="text-xs font-medium text-[#555F5A] mt-1.5">
            Présélectionnées / retenues
          </p>
        </div>
        <div className="rounded-[20px] bg-white border border-[#E2E5E1] p-5">
          <p className="text-3xl font-semibold font-mono tabular-nums text-[#8C4D00]">
            {kpis.aFinaliser}
          </p>
          <p className="text-xs font-medium text-[#555F5A] mt-1.5">
            Actions en cours
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Répartition par domaine */}
        <section className="lg:col-span-7 rounded-[24px] border border-[#E2E5E1] bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-medium text-[#10241C]">
              Répartition par domaine de contribution
            </h2>
            <button
              type="button"
              onClick={onNavigateCandidatures}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#10241C] hover:underline underline-offset-4 cursor-pointer"
            >
              <span>Voir la liste</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="space-y-3">
            {kpis.byDomain.map((entry) => (
              <div key={entry.domainId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#10241C] font-medium">
                    {getDomainShortLabel(entry.domainId)}
                  </span>
                  <span className="font-mono tabular-nums text-[#555F5A]">
                    {entry.count}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#EFECE2] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#10241C]"
                    style={{
                      width: `${Math.round((entry.count / maxDomainCount) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Ancrage géographique + Alertes techniques */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-[24px] border border-[#E2E5E1] bg-white p-5 sm:p-6 space-y-3.5">
            <h2 className="text-base font-medium text-[#10241C]">
              Villes & modes déclarés
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {kpis.byMode.map((m) => (
                <div
                  key={m.mode}
                  className="rounded-[16px] bg-[#FBFBF9] border border-[#EFECE2] p-3.5"
                >
                  <p className="text-xl font-semibold font-mono tabular-nums text-[#10241C]">
                    {m.count}
                  </p>
                  <p className="text-xs text-[#555F5A] mt-0.5">
                    {getModeLabel(m.mode)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[24px] bg-[#FFF8E6] border border-[#F2E2B6] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#8C4D00]">
                <AlertTriangle
                  className="h-4.5 w-4.5 shrink-0"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold">Erreurs d’intégration</h2>
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#8C4D00]">
                {pendingErrors.length} à traiter
              </span>
            </div>
            <p className="text-xs text-[#555F5A] leading-relaxed">
              {pendingErrors.length === 0
                ? "Aucune anomalie d’intégration en attente de traitement."
                : "Des événements e-mail ou de synchronisation documentaire nécessitent une vérification."}
            </p>
            <Button variant="secondary" size="sm" onClick={onNavigateErrors}>
              Ouvrir le suivi technique
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}

export function InternalEvaluationsQueueView({
  details,
  onSelectApplication,
}: {
  details: InternalApplicationDetail[];
  onSelectApplication: (appId: string) => void;
}) {
  const allEvals = details.flatMap((d) =>
    d.evaluations.map((ev) => ({ ...ev, appId: d.id })),
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight">
          Évaluations
        </h1>
        <p className="text-sm text-[#555F5A] mt-1">
          Suivi des évaluations adaptées aux domaines et aux niveaux déclarés.
        </p>
      </div>

      {allEvals.length === 0 ? (
        <div className="rounded-[22px] border border-[#E2E5E1] bg-white p-8 text-center text-sm text-[#555F5A]">
          Aucune évaluation n’est enregistrée actuellement.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allEvals.map((ev) => {
            const safeLink = sanitizeExternalUrl(ev.submittedLink);
            return (
              <div
                key={ev.id}
                className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#555F5A]">
                      <ClipboardCheck
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      {ev.reference}
                    </span>
                    <span className="rounded-full bg-[#E8EFEA] text-[#10241C] px-2.5 py-0.5 text-[11px] font-medium">
                      {ev.status === "a_realiser"
                        ? "À réaliser"
                        : ev.status === "soumise"
                          ? "Transmise"
                          : ev.status === "examinee"
                            ? "Examinée"
                            : "En cours"}
                    </span>
                  </div>
                  <h2 className="text-base font-medium text-[#10241C]">
                    {ev.title}
                  </h2>
                  <p className="text-xs text-[#555F5A]">
                    {ev.candidateName} · {getDomainShortLabel(ev.domainId)}
                  </p>
                  {ev.summary && (
                    <p className="text-xs text-[#35443C] pt-1">{ev.summary}</p>
                  )}
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#10241C] underline underline-offset-4 pt-1"
                    >
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>Ouvrir le rendu</span>
                    </a>
                  )}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onSelectApplication(ev.appId)}
                  className="self-start"
                >
                  Ouvrir le dossier
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function InternalMessagesFeedView({
  details,
  onSelectApplication,
}: {
  details: InternalApplicationDetail[];
  onSelectApplication: (appId: string) => void;
}) {
  const messages = details.flatMap((d) =>
    d.officialMessages.map((msg) => ({ ...msg, appId: d.id })),
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight">
          Messages officiels
        </h1>
        <p className="text-sm text-[#555F5A] mt-1">
          Communications publiées vers les espaces candidats privés.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-[22px] border border-[#E2E5E1] bg-white p-8 text-center text-sm text-[#555F5A]">
          Aucun message officiel envoyé pour le moment.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mail
                    className="h-4 w-4 text-[#10241C] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-sm font-semibold text-[#10241C]">
                    {msg.subject}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#555F5A]">
                  {msg.sentAt}
                </span>
              </div>
              <p className="text-xs text-[#555F5A]">
                Destinataire :{" "}
                <span className="font-medium text-[#10241C]">
                  {msg.candidateName}
                </span>{" "}
                (<span className="font-mono">{msg.reference}</span>) · Par{" "}
                {msg.sentByLabel}
              </p>
              <p className="text-sm text-[#35443C] leading-relaxed">
                {msg.body}
              </p>
              <button
                type="button"
                onClick={() => onSelectApplication(msg.appId)}
                className="text-xs font-medium text-[#10241C] underline underline-offset-4 hover:text-[#8C4D00] cursor-pointer"
              >
                Ouvrir le dossier associé
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function InternalDocumentsView({
  details,
  onSelectApplication,
}: {
  details: InternalApplicationDetail[];
  onSelectApplication: (appId: string) => void;
}) {
  const docs = details.flatMap((d) =>
    d.attachments.map((att) => ({ ...att, appId: d.id })),
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight">
          Documents
        </h1>
        <p className="text-sm text-[#555F5A] mt-1">
          Pièces jointes déposées par les candidats et état de synchronisation.
        </p>
      </div>

      <div className="rounded-[22px] border border-[#E2E5E1] bg-white overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 text-xs font-medium text-[#555F5A] bg-[#FBFBF9] border-b border-[#EFECE2]">
          <span className="col-span-4">Fichier</span>
          <span className="col-span-3">Candidat / référence</span>
          <span className="col-span-2">Taille</span>
          <span className="col-span-2">État</span>
          <span className="col-span-1 text-right">Action</span>
        </div>
        <div className="divide-y divide-[#EFECE2]">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-3 px-5 py-3.5 items-center text-sm"
            >
              <div className="md:col-span-4 flex items-center gap-2.5 min-w-0">
                <FileText
                  className="h-4 w-4 text-[#555F5A] shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-medium text-[#10241C] truncate">
                    {doc.fileName}
                  </p>
                  <p className="text-xs text-[#555F5A] truncate">
                    {getDocumentCategoryLabel(doc.category)}
                  </p>
                </div>
              </div>
              <div className="md:col-span-3 text-xs">
                <p className="font-medium text-[#10241C]">
                  {doc.candidateName}
                </p>
                <p className="font-mono text-[#555F5A]">{doc.reference}</p>
              </div>
              <div className="md:col-span-2 text-xs font-mono tabular-nums text-[#555F5A]">
                {formatBytes(doc.sizeBytes)}
              </div>
              <div className="md:col-span-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-medium inline-flex items-center gap-1",
                    doc.storageStatus === "disponible" &&
                      "bg-[#E6F3DF] text-[#2B5816]",
                    doc.storageStatus === "synchronisation" &&
                      "bg-[#FFF8D6] text-[#7B6000]",
                    doc.storageStatus === "erreur_sync" &&
                      "bg-[#FCEAE6] text-[#9B230E]",
                  )}
                >
                  {doc.storageStatus === "disponible" && (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  )}
                  {doc.storageStatus === "disponible"
                    ? "Disponible"
                    : doc.storageStatus === "synchronisation"
                      ? "Synchronisation"
                      : "Erreur sync."}
                </span>
              </div>
              <div className="md:col-span-1 md:text-right">
                <button
                  type="button"
                  onClick={() => onSelectApplication(doc.appId)}
                  className="text-xs font-medium text-[#10241C] underline underline-offset-4 cursor-pointer"
                >
                  Voir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function InternalIntegrationErrorsView({
  errors,
  onRetry,
}: {
  errors: InternalIntegrationError[];
  onRetry?: (errorId: string) => Promise<void>;
}) {
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleRetry(id: string) {
    if (!onRetry) return;
    setRetryingId(id);
    setFeedback(null);
    try {
      await onRetry(id);
      setFeedback("Demande de relance enregistrée côté file d’intégration.");
    } finally {
      setRetryingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight">
          Erreurs d’intégration
        </h1>
        <p className="text-sm text-[#555F5A] mt-1">
          Anomalies techniques remontées par les services de messagerie, de
          stockage et de notification.
        </p>
      </div>

      {feedback && (
        <Alert variant="success" onDismiss={() => setFeedback(null)}>
          {feedback}
        </Alert>
      )}

      {errors.length === 0 ? (
        <div className="rounded-[22px] border border-[#E2E5E1] bg-white p-8 text-center text-sm text-[#555F5A]">
          Aucune erreur d’intégration signalée.
        </div>
      ) : (
        <div className="space-y-3">
          {errors.map((err) => (
            <article
              key={err.id}
              className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F3F5F2] px-2.5 py-0.5 text-[11px] font-medium text-[#10241C]">
                    {err.service}
                  </span>
                  {err.reference && (
                    <span className="font-mono text-[11px] text-[#555F5A]">
                      {err.reference}
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                      err.status === "a_traiter" &&
                        "bg-[#FCEAE6] text-[#9B230E]",
                      err.status === "relancee" &&
                        "bg-[#FFF8D6] text-[#7B6000]",
                      err.status === "resolue" && "bg-[#E6F3DF] text-[#2B5816]",
                    )}
                  >
                    {err.status === "a_traiter"
                      ? "À traiter"
                      : err.status === "relancee"
                        ? "Relance demandée"
                        : "Résolue"}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#10241C]">
                  {err.summary}
                </p>
                <p className="text-xs text-[#555F5A]">{err.technicalHint}</p>
                <p className="text-[11px] font-mono tabular-nums text-[#7C8680]">
                  {err.occurredAt} · Tentatives : {err.retryCount}
                </p>
              </div>

              {err.status !== "resolue" && onRetry && err.retryable ? (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={retryingId === err.id}
                  leftIcon={
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                  onClick={() => void handleRetry(err.id)}
                  className="self-start sm:self-center shrink-0"
                >
                  Relancer
                </Button>
              ) : err.status !== "resolue" ? (
                <span className="text-xs text-[#8C4D00] shrink-0">
                  Reprise manuelle requise
                </span>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function InternalOperationsView({
  errors,
  retentionCandidates,
  loading,
  onCleanExpiredAccessRecords,
}: {
  errors: InternalIntegrationError[];
  retentionCandidates: InternalRetentionCandidate[];
  loading: boolean;
  onCleanExpiredAccessRecords: () => Promise<void>;
}) {
  const [cleaning, setCleaning] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const failedEmails = errors.filter(
    (error) => error.service === "E-mail (SMTP)",
  );
  const failedUploads = errors.filter(
    (error) => error.service === "Stockage documentaire",
  );

  async function clean() {
    setCleaning(true);
    setFeedback(null);
    try {
      await onCleanExpiredAccessRecords();
      setFeedback("Les codes et sessions expirés ont été nettoyés.");
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Le nettoyage n’a pas pu être exécuté.",
      );
    } finally {
      setCleaning(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight">
          Opérations & conformité
        </h1>
        <p className="text-sm text-[#555F5A] mt-1">
          Contrôles de reprise, de messagerie et de conservation des dossiers.
        </p>
      </div>

      {feedback && (
        <Alert variant="success" onDismiss={() => setFeedback(null)}>
          {feedback}
        </Alert>
      )}

      <section className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#10241C]">
              Nettoyage des accès expirés
            </h2>
            <p className="text-xs text-[#555F5A] mt-1">
              Supprime uniquement les codes d’accès et sessions déjà expirés.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            loading={cleaning}
            onClick={() => void clean()}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Nettoyer maintenant
          </Button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#10241C]">
              Échecs e-mail
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#9B230E]">
              {failedEmails.length}
            </span>
          </div>
          {failedEmails.length === 0 ? (
            <p className="text-sm text-[#555F5A]">
              Aucun échec SMTP en attente.
            </p>
          ) : (
            <div className="space-y-2">
              {failedEmails.map((error) => (
                <div
                  key={error.id}
                  className="rounded-[14px] bg-[#FCEAE6] p-3 text-xs"
                >
                  <p className="font-medium text-[#7D1A09]">{error.summary}</p>
                  <p className="text-[#9B230E] mt-1">{error.technicalHint}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#10241C]">
              Échecs de stockage
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#9B230E]">
              {failedUploads.length}
            </span>
          </div>
          {failedUploads.length === 0 ? (
            <p className="text-sm text-[#555F5A]">
              Aucun téléversement en échec.
            </p>
          ) : (
            <div className="space-y-2">
              {failedUploads.map((error) => (
                <div
                  key={error.id}
                  className="rounded-[14px] bg-[#FFF8E6] p-3 text-xs"
                >
                  <p className="font-medium text-[#8C4D00]">{error.summary}</p>
                  <p className="text-[#8C4D00] mt-1">{error.technicalHint}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#10241C]">
              Dossiers à examiner au titre de la conservation
            </h2>
            <p className="text-xs text-[#555F5A] mt-1">
              Dossiers de plus de 24 mois pouvant faire l’objet d’une décision
              de conservation ou de suppression.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#555F5A]">
            {loading ? "…" : retentionCandidates.length}
          </span>
        </div>
        {retentionCandidates.length === 0 ? (
          <p className="text-sm text-[#555F5A]">Aucun dossier à examiner.</p>
        ) : (
          <div className="divide-y divide-[#EFECE2]">
            {retentionCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <span className="font-mono text-xs text-[#10241C]">
                  {candidate.reference}
                </span>
                <span className="text-xs text-[#555F5A]">
                  {candidate.status} · créé le {candidate.createdAt}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
