"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FolderOpen,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  Settings2,
  Users,
  X,
} from "lucide-react";
import { InternalDetailDrawer } from "@/components/internal/InternalDetailDrawer";
import {
  InternalDocumentsView,
  InternalEvaluationsQueueView,
  InternalIntegrationErrorsView,
  InternalMessagesFeedView,
  InternalOverviewView,
  InternalOperationsView,
} from "@/components/internal/InternalViews";
import {
  DemoStateBar,
  PrivateApiErrorState,
  PrivateEmptyState,
  PrivateForbiddenState,
  PrivateLoadingSkeleton,
  PrivateNetworkErrorState,
  PrivateNotFoundState,
  PrivateSessionExpiredState,
} from "@/components/private/StatePanels";
import { Button } from "@/components/ui/Button";
import { MonarqueLogo } from "@/components/ui/MonarqueLogo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  COLLABORATION_MODES,
  SPONTANEOUS_EXPERTISES,
} from "@/data/portal-content";
import {
  IS_INTERNAL_MOCK_MODE,
  addInternalPrivateNote,
  closeInternalInformationRequest,
  createInternalInformationRequest,
  createInternalEvaluation,
  addInternalEvaluationObservation,
  cleanExpiredAccessRecords,
  fetchAllInternalDetailsForViews,
  fetchIntegrationErrors,
  fetchRetentionCandidates,
  retryIntegrationError,
  fetchInternalApplicationDetail,
  fetchInternalApplications,
  fetchInternalDashboard,
  fetchInternalSession,
  fetchInternalStatusOptions,
  logoutInternal,
  remindInternalInformationRequest,
  resetInternalDemoState,
  sendInternalOfficialMessage,
  updateInternalApplicationStatus,
  updateInternalEvaluationStatus,
} from "@/lib/api/internal-portal-api";
import {
  ALL_OFFICIAL_STATUSES,
  getDomainShortLabel,
  getModeLabel,
  getStatusLabel,
} from "@/lib/private-utils";
import {
  InternalApiError,
  InternalApplicationDetail,
  InternalApplicationFilters,
  InternalApplicationSummary,
  InternalDashboardKpis,
  InternalDetailTab,
  InternalEvaluation,
  InternalIntegrationError,
  InternalNavSection,
  InternalOperatorProfile,
  InternalStatusTransitionOption,
  InternalRetentionCandidate,
  InternalPreviewState,
} from "@/types/internal";
import {
  ApplicationStatus,
  CollaborationMode,
  ContributionDomainId,
} from "@/types/portal";
import { cn } from "@/lib/utils";

const PREVIEW_OPTIONS: { value: InternalPreviewState; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "loading", label: "Chargement" },
  { value: "empty", label: "Liste vide" },
  { value: "network_error", label: "Erreur réseau" },
  { value: "api_error", label: "Erreur API" },
  { value: "forbidden", label: "Permission refusée (403)" },
  { value: "session_expired", label: "Session expirée (401)" },
  { value: "not_found", label: "Introuvable (404)" },
];

const NAV_ITEMS: {
  id: InternalNavSection;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "dashboard",
    label: "Tableau de bord",
    icon: (
      <LayoutDashboard className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
    ),
  },
  {
    id: "candidatures",
    label: "Candidatures",
    icon: <Users className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />,
  },
  {
    id: "evaluations",
    label: "Évaluations",
    icon: (
      <ClipboardCheck className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
    ),
  },
  {
    id: "messages",
    label: "Messages officiels",
    icon: <Mail className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />,
  },
  {
    id: "documents",
    label: "Documents",
    icon: <FolderOpen className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />,
  },
  {
    id: "erreurs",
    label: "Erreurs d’intégration",
    icon: <AlertTriangle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />,
  },
  {
    id: "operations",
    label: "Opérations & conformité",
    icon: <Settings2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />,
  },
];

const PAGE_SIZE = 6;

const DEFAULT_FILTERS: InternalApplicationFilters = {
  search: "",
  domain: "",
  status: "",
  mode: "",
  sortBy: "recent",
};

function internalLoginPath(): string {
  if (typeof window === "undefined") return "/interne/connexion";
  const currentPath = `${window.location.pathname}${window.location.search}`;
  return `/interne/connexion?next=${encodeURIComponent(
    currentPath.startsWith("/interne") ? currentPath : "/interne",
  )}`;
}

function redirectToInternalLogin(): void {
  window.location.replace(internalLoginPath());
}

export function InternalPortalApp() {
  const [operator, setOperator] = useState<InternalOperatorProfile | null>(
    null,
  );
  const [activeNav, setActiveNav] =
    useState<InternalNavSection>("candidatures");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [kpis, setKpis] = useState<InternalDashboardKpis | null>(null);
  const [applications, setApplications] = useState<
    InternalApplicationSummary[]
  >([]);
  const [allDetails, setAllDetails] = useState<InternalApplicationDetail[]>([]);
  const [integrationErrors, setIntegrationErrors] = useState<
    InternalIntegrationError[]
  >([]);
  const [retentionCandidates, setRetentionCandidates] = useState<
    InternalRetentionCandidate[]
  >([]);
  const [operationsLoading, setOperationsLoading] = useState(false);

  const [filters, setFilters] =
    useState<InternalApplicationFilters>(DEFAULT_FILTERS);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] =
    useState<InternalApplicationDetail | null>(null);
  const [statusOptions, setStatusOptions] = useState<
    InternalStatusTransitionOption[]
  >([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState<InternalDetailTab>("apercu");
  const [drawerOpenOnMobile, setDrawerOpenOnMobile] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [globalError, setGlobalError] = useState<InternalApiError | null>(null);
  const [previewState, setPreviewState] =
    useState<InternalPreviewState>("normal");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const loadWorkspaceData = useCallback(
    async (
      currentFilters: InternalApplicationFilters,
      preferredId?: string | null,
    ) => {
      setIsLoading(true);
      setGlobalError(null);
      try {
        const session = await fetchInternalSession();
        const [nextKpis, nextApps, nextErrors, nextDetails] = await Promise.all(
          [
            fetchInternalDashboard(),
            fetchInternalApplications(currentFilters),
            fetchIntegrationErrors(),
            fetchAllInternalDetailsForViews(),
          ],
        );

        setOperator(session);
        setKpis(nextKpis);
        setApplications(nextApps);
        setIntegrationErrors(nextErrors);
        setAllDetails(nextDetails);

        const idToOpen =
          preferredId && nextApps.some((a) => a.id === preferredId)
            ? preferredId
            : (nextApps[0]?.id ?? null);
        if (idToOpen) {
          setSelectedId(idToOpen);
          const [d, options] = await Promise.all([
            fetchInternalApplicationDetail(idToOpen),
            fetchInternalStatusOptions(idToOpen),
          ]);
          setSelectedDetail(d);
          setStatusOptions(options.options);
        } else {
          setSelectedId(null);
          setSelectedDetail(null);
          setStatusOptions([]);
        }
      } catch (err) {
        const apiErr = err as InternalApiError;
        setGlobalError({
          code: apiErr?.code ?? "API_ERROR",
          message: apiErr?.message ?? "Impossible de charger l’espace interne.",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    fetchInternalSession()
      .then(async (session) => {
        const [nextKpis, nextApps, nextErrors, nextDetails] = await Promise.all(
          [
            fetchInternalDashboard(),
            fetchInternalApplications(DEFAULT_FILTERS),
            fetchIntegrationErrors(),
            fetchAllInternalDetailsForViews(),
          ],
        );
        if (cancelled) return;
        setOperator(session);
        setKpis(nextKpis);
        setApplications(nextApps);
        setIntegrationErrors(nextErrors);
        setAllDetails(nextDetails);

        const firstId = nextApps[0]?.id ?? null;
        if (firstId) {
          setSelectedId(firstId);
          const [firstDetail, options] = await Promise.all([
            fetchInternalApplicationDetail(firstId),
            fetchInternalStatusOptions(firstId),
          ]);
          if (!cancelled) {
            setSelectedDetail(firstDetail);
            setStatusOptions(options.options);
          }
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const apiErr = err as InternalApiError;
        setGlobalError({
          code: apiErr?.code ?? "API_ERROR",
          message: apiErr?.message ?? "Impossible de charger l’espace interne.",
        });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (activeNav !== "operations") return;
    let cancelled = false;
    setOperationsLoading(true);
    fetchRetentionCandidates()
      .then((candidates) => {
        if (!cancelled) setRetentionCandidates(candidates);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const apiErr = err as InternalApiError;
        setGlobalError({
          code: apiErr?.code ?? "API_ERROR",
          message:
            apiErr?.message ??
            "Impossible de charger les dossiers de conservation.",
        });
      })
      .finally(() => {
        if (!cancelled) setOperationsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeNav]);

  const handleRetryIntegrationError = useCallback(async (id: string) => {
    const errors = await retryIntegrationError(id);
    setIntegrationErrors(errors);
  }, []);

  async function handleCleanExpiredAccessRecords() {
    await cleanExpiredAccessRecords();
    setRetentionCandidates(await fetchRetentionCandidates());
  }

  useEffect(() => {
    if (!IS_INTERNAL_MOCK_MODE && globalError?.code === "SESSION_EXPIRED") {
      redirectToInternalLogin();
    }
  }, [globalError]);

  async function applyFilters(next: InternalApplicationFilters) {
    setFilters(next);
    setPage(1);
    try {
      const nextApps = await fetchInternalApplications(next);
      setApplications(nextApps);
      if (selectedId && !nextApps.some((a) => a.id === selectedId)) {
        setSelectedId(nextApps[0]?.id ?? null);
        if (nextApps[0]) {
          const [d, options] = await Promise.all([
            fetchInternalApplicationDetail(nextApps[0].id),
            fetchInternalStatusOptions(nextApps[0].id),
          ]);
          setSelectedDetail(d);
          setStatusOptions(options.options);
        } else {
          setSelectedDetail(null);
          setStatusOptions([]);
        }
      }
    } catch (err) {
      const apiErr = err as InternalApiError;
      setGlobalError({
        code: apiErr?.code ?? "API_ERROR",
        message: apiErr?.message ?? "Erreur lors du filtrage.",
      });
    }
  }

  async function handleSelectRow(id: string) {
    setSelectedId(id);
    setDrawerOpenOnMobile(true);
    setDetailLoading(true);
    setDetailTab("apercu");
    try {
      const [d, options] = await Promise.all([
        fetchInternalApplicationDetail(id),
        fetchInternalStatusOptions(id),
      ]);
      setSelectedDetail(d);
      setStatusOptions(options.options);
    } catch (err) {
      const apiErr = err as InternalApiError;
      setGlobalError({
        code: apiErr?.code ?? "API_ERROR",
        message:
          apiErr?.message ?? "Impossible de charger le détail du dossier.",
      });
    } finally {
      setDetailLoading(false);
    }
  }

  async function refreshAfterMutation(updated: InternalApplicationDetail) {
    const [options, nextKpis, nextApps, nextDetails] = await Promise.all([
      fetchInternalStatusOptions(updated.reference),
      fetchInternalDashboard(),
      fetchInternalApplications(filters),
      fetchAllInternalDetailsForViews(),
    ]);
    setSelectedDetail(updated);
    setStatusOptions(options.options);
    setKpis(nextKpis);
    setApplications(nextApps);
    setAllDetails(nextDetails);
  }

  async function handleUpdateStatus(
    status: ApplicationStatus,
    comment: string,
    idempotencyKey: string,
  ) {
    if (!selectedDetail) return;
    const updated = await updateInternalApplicationStatus(
      selectedDetail.id,
      status,
      comment,
      idempotencyKey,
    );
    await refreshAfterMutation(updated);
  }

  async function handleAddPrivateNote(body: string) {
    if (!selectedDetail) return;
    const updated = await addInternalPrivateNote(selectedDetail.id, body);
    await refreshAfterMutation(updated);
  }

  async function handleSendOfficialMessage(subject: string, body: string) {
    if (!selectedDetail) return;
    const updated = await sendInternalOfficialMessage(selectedDetail.id, {
      subject,
      body,
    });
    await refreshAfterMutation(updated);
  }

  async function handleCreateEvaluation(
    title: string,
    formatLabel: string,
    summary: string,
  ) {
    if (!selectedDetail) return;
    const updated = await createInternalEvaluation(selectedDetail.id, {
      title,
      formatLabel,
      summary,
    });
    await refreshAfterMutation(updated);
  }

  async function handleCreateInformationRequest(payload: {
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
  }) {
    if (!selectedDetail) return;
    await createInternalInformationRequest(selectedDetail.reference, payload);
    const updated = await fetchInternalApplicationDetail(
      selectedDetail.reference,
    );
    setSelectedDetail(updated);
    setAllDetails((current) =>
      current.map((detail) => (detail.id === updated.id ? updated : detail)),
    );
  }

  async function handleRemindInformationRequest(
    requestId: string,
    message?: string,
  ) {
    if (!selectedDetail) return;
    await remindInternalInformationRequest(
      selectedDetail.reference,
      requestId,
      message,
    );
    const updated = await fetchInternalApplicationDetail(
      selectedDetail.reference,
    );
    setSelectedDetail(updated);
  }

  async function handleCloseInformationRequest(
    requestId: string,
    reason: string,
  ) {
    if (!selectedDetail) return;
    await closeInternalInformationRequest(
      selectedDetail.reference,
      requestId,
      reason,
    );
    const updated = await fetchInternalApplicationDetail(
      selectedDetail.reference,
    );
    setSelectedDetail(updated);
  }

  async function handleUpdateEvaluationStatus(
    evalId: string,
    status: InternalEvaluation["status"],
  ) {
    if (!selectedDetail) return;
    const updated = await updateInternalEvaluationStatus(
      selectedDetail.id,
      evalId,
      status,
    );
    await refreshAfterMutation(updated);
  }

  async function handleAddEvaluationObservation(
    evalId: string,
    notes: string,
    score?: number,
  ) {
    await addInternalEvaluationObservation(evalId, notes, score);
    if (!selectedDetail) return;
    const updated = await fetchInternalApplicationDetail(selectedDetail.id);
    setSelectedDetail(updated);
    setAllDetails((current) =>
      current.map((detail) => (detail.id === updated.id ? updated : detail)),
    );
  }

  function handleResetDemo() {
    resetInternalDemoState();
    setFilters(DEFAULT_FILTERS);
    setPage(1);
    setPreviewState("normal");
    void loadWorkspaceData(DEFAULT_FILTERS);
  }

  const pendingErrorsCount = integrationErrors.filter(
    (e) => e.status === "a_traiter",
  ).length;
  const totalPages = Math.max(1, Math.ceil(applications.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedApps = applications.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function renderSimulatedOrErrorState(): React.ReactNode | null {
    if (isLoading || (IS_INTERNAL_MOCK_MODE && previewState === "loading")) {
      return <PrivateLoadingSkeleton variant="dashboard" />;
    }
    if (IS_INTERNAL_MOCK_MODE && previewState === "network_error") {
      return (
        <PrivateNetworkErrorState onRetry={() => setPreviewState("normal")} />
      );
    }
    if (IS_INTERNAL_MOCK_MODE && previewState === "api_error") {
      return <PrivateApiErrorState onRetry={() => setPreviewState("normal")} />;
    }
    if (IS_INTERNAL_MOCK_MODE && previewState === "forbidden") {
      return (
        <PrivateForbiddenState
          onBack={() => {
            window.location.assign("/");
          }}
        />
      );
    }
    if (IS_INTERNAL_MOCK_MODE && previewState === "session_expired") {
      return (
        <PrivateSessionExpiredState
          description="Votre session opérations a expiré. Reconnectez-vous via l’authentification serveur sécurisée."
          actionLabel="Actualiser la session"
          onReconnect={() => {
            setPreviewState("normal");
            void loadWorkspaceData(filters);
          }}
        />
      );
    }
    if (IS_INTERNAL_MOCK_MODE && previewState === "not_found") {
      return (
        <PrivateNotFoundState
          title="Dossier introuvable"
          description="La candidature demandée n’existe pas ou a été retirée."
          actionLabel="Revenir à la liste"
          onAction={() => setPreviewState("normal")}
        />
      );
    }
    if (IS_INTERNAL_MOCK_MODE && previewState === "empty") {
      return (
        <PrivateEmptyState
          title="Aucune candidature enregistrée"
          description="Les dossiers soumis depuis le portail public apparaîtront ici dès leur réception."
          actionLabel="Revenir à l’affichage normal"
          onAction={() => setPreviewState("normal")}
        />
      );
    }
    if (globalError) {
      if (globalError.code === "FORBIDDEN") {
        return (
          <PrivateForbiddenState onBack={() => window.location.assign("/")} />
        );
      }
      if (globalError.code === "SESSION_EXPIRED") {
        return (
          <PrivateSessionExpiredState
            description={globalError.message}
            onReconnect={() => void loadWorkspaceData(filters)}
          />
        );
      }
      if (globalError.code === "NETWORK_ERROR") {
        return (
          <PrivateNetworkErrorState
            message={globalError.message}
            onRetry={() => void loadWorkspaceData(filters)}
          />
        );
      }
      return (
        <PrivateApiErrorState
          message={globalError.message}
          onRetry={() => void loadWorkspaceData(filters)}
        />
      );
    }
    return null;
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#10241C] text-[#FBFBF9] relative overflow-hidden">
      {/* Motif géométrique discret bas de barre latérale */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 w-56 h-56 rounded-full border-[14px] border-[#6BAA16]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-4 w-44 h-44 rounded-full border-[10px] border-[#6BAA16]/20"
      />

      <div className="px-5 pt-6 pb-5 flex items-center justify-between gap-2 relative z-10">
        <Link href="/" aria-label="MonarQue Group — Portail public">
          <MonarqueLogo variant="light" markSize={32} />
        </Link>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Fermer la navigation"
          className="lg:hidden h-9 w-9 rounded-full bg-white/10 text-white inline-flex items-center justify-center cursor-pointer"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Navigation interne MonarQue Group"
        className="px-3 flex-1 space-y-1 relative z-10"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveNav(item.id);
                setMobileSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center justify-between gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer text-left",
                isActive
                  ? "bg-[#2B4337] text-white"
                  : "text-[#C8D4CC] hover:bg-white/8 hover:text-white",
              )}
            >
              <span className="inline-flex items-center gap-3 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === "erreurs" && pendingErrorsCount > 0 && (
                <span className="rounded-full bg-[#D63B1E] text-white text-[11px] font-mono tabular-nums px-2 py-0.5 leading-none shrink-0">
                  {pendingErrorsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-3 pb-6 pt-4 border-t border-white/10 relative z-10 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-sm text-[#C8D4CC] hover:bg-white/8 hover:text-white transition-colors"
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Portail public</span>
        </Link>
        <button
          type="button"
          onClick={() =>
            void logoutInternal()
              .catch(() => undefined)
              .finally(() => redirectToInternalLogin())
          }
          className="w-full flex items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-sm text-[#C8D4CC] hover:bg-white/8 hover:text-white transition-colors cursor-pointer text-left"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </div>
  );

  const overrideView = renderSimulatedOrErrorState();

  return (
    <div className="min-h-screen flex bg-[#FBFBF9] text-[#10241C] overflow-x-hidden">
      {/* Sidebar desktop */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Sidebar mobile drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-[#10241C]/55"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Colonne principale */}
      <div className="flex-1 min-w-0 flex flex-col">
        {IS_INTERNAL_MOCK_MODE && (
          <DemoStateBar
            value={previewState}
            onChange={setPreviewState}
            options={PREVIEW_OPTIONS}
            onReset={handleResetDemo}
          />
        )}

        {/* Barre supérieure */}
        <header className="h-16 bg-white border-b border-[#EFECE2] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Ouvrir le menu interne"
              className="lg:hidden h-10 w-10 rounded-full hover:bg-[#E8EFEA] inline-flex items-center justify-center text-[#10241C] shrink-0 cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#555F5A] truncate hidden sm:inline">
                Espace opérations
              </span>
              <span
                className="text-[#AAB4AE] hidden sm:inline"
                aria-hidden="true"
              >
                ·
              </span>
              <span className="font-semibold text-[#10241C] truncate">
                MonarQue Group
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveNav("erreurs")}
              aria-label={`${pendingErrorsCount} erreur(s) d’intégration à traiter`}
              className="relative h-10 w-10 rounded-full hover:bg-[#E8EFEA] inline-flex items-center justify-center text-[#10241C] transition-colors cursor-pointer"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {pendingErrorsCount > 0 && (
                <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-[#FF8D00] ring-2 ring-white" />
              )}
            </button>

            <span className="h-6 w-px bg-[#EFECE2]" aria-hidden="true" />

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full pr-2 hover:bg-[#F3F5F2] transition-colors cursor-pointer"
                aria-expanded={profileMenuOpen}
              >
                <span className="h-9 w-9 rounded-full bg-[#DDE9E1] text-[#10241C] text-xs font-semibold inline-flex items-center justify-center">
                  {operator?.initials ?? "MQ"}
                </span>
                <span className="hidden md:inline text-xs font-medium text-[#10241C]">
                  {operator?.roleLabel ?? "Opérations"}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-[18px] border border-[#E2E5E1] bg-white p-3 shadow-lg shadow-[#10241C]/8 z-40">
                  <p className="text-sm font-medium text-[#10241C]">
                    {operator?.fullName ?? "Membre habilité"}
                  </p>
                  <p className="text-xs text-[#555F5A]">
                    {operator?.roleLabel}
                  </p>
                  <p className="text-[11px] font-mono text-[#7C8680] mt-0.5 break-all">
                    {operator?.email}
                  </p>
                  <div className="mt-3 pt-2.5 border-t border-[#EFECE2] flex flex-col gap-1">
                    <Link
                      href="/"
                      className="rounded-[10px] px-2.5 py-2 text-xs text-[#10241C] hover:bg-[#E8EFEA]"
                    >
                      Ouvrir le portail public
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        void logoutInternal()
                          .catch(() => undefined)
                          .finally(() => redirectToInternalLogin());
                      }}
                      className="rounded-[10px] px-2.5 py-2 text-xs text-[#9B230E] hover:bg-[#FCEAE6] text-left cursor-pointer"
                    >
                      Fermer la session
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contenu principal + panneau latéral fiche dossier */}
        <div className="flex-1 min-w-0 flex">
          <main
            className={cn(
              "flex-1 min-w-0 px-4 sm:px-6 lg:px-7 py-6 sm:py-7",
              activeNav === "candidatures" && "xl:border-r xl:border-[#EFECE2]",
            )}
          >
            {overrideView ? (
              <div className="py-6">{overrideView}</div>
            ) : activeNav === "dashboard" && kpis ? (
              <InternalOverviewView
                kpis={kpis}
                errors={integrationErrors}
                onNavigateCandidatures={() => setActiveNav("candidatures")}
                onNavigateErrors={() => setActiveNav("erreurs")}
              />
            ) : activeNav === "evaluations" ? (
              <InternalEvaluationsQueueView
                details={allDetails}
                onSelectApplication={(appId) => {
                  setActiveNav("candidatures");
                  void handleSelectRow(appId);
                }}
              />
            ) : activeNav === "messages" ? (
              <InternalMessagesFeedView
                details={allDetails}
                onSelectApplication={(appId) => {
                  setActiveNav("candidatures");
                  void handleSelectRow(appId);
                }}
              />
            ) : activeNav === "documents" ? (
              <InternalDocumentsView
                details={allDetails}
                onSelectApplication={(appId) => {
                  setActiveNav("candidatures");
                  void handleSelectRow(appId);
                }}
              />
            ) : activeNav === "erreurs" ? (
              <InternalIntegrationErrorsView
                errors={integrationErrors}
                onRetry={handleRetryIntegrationError}
              />
            ) : activeNav === "operations" ? (
              <InternalOperationsView
                errors={integrationErrors}
                retentionCandidates={retentionCandidates}
                loading={operationsLoading}
                onCleanExpiredAccessRecords={handleCleanExpiredAccessRecords}
              />
            ) : (
              /* Vue principale : Candidatures (fidèle à la maquette interne) */
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-medium text-[#10241C] tracking-tight">
                    Candidatures
                  </h1>
                  <p className="text-sm text-[#555F5A] mt-1">
                    Suivi et traitement des candidatures de collaboration.
                  </p>
                </div>

                {/* Bandeau KPI compact */}
                {kpis && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="rounded-[18px] bg-[#DDE9E1] px-4 py-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-2xl font-semibold font-mono tabular-nums text-[#10241C] leading-none">
                          {kpis.total}
                        </p>
                        <p className="text-xs text-[#35443C] mt-1.5">
                          Candidatures
                        </p>
                      </div>
                      <Users
                        className="h-5 w-5 text-[#2B5816] shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="rounded-[18px] bg-white border border-[#E2E5E1] px-4 py-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-2xl font-semibold font-mono tabular-nums text-[#10241C] leading-none">
                          {kpis.enAnalyse}
                        </p>
                        <p className="text-xs text-[#555F5A] mt-1.5">
                          En analyse
                        </p>
                      </div>
                      <Search
                        className="h-5 w-5 text-[#FF8D00] shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="rounded-[18px] bg-white border border-[#E2E5E1] px-4 py-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-2xl font-semibold font-mono tabular-nums text-[#10241C] leading-none">
                          {kpis.preselectionnees}
                        </p>
                        <p className="text-xs text-[#555F5A] mt-1.5">
                          Présélectionnées
                        </p>
                      </div>
                      <CheckCircle2
                        className="h-5 w-5 text-[#6BAA16] shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="rounded-[18px] bg-white border border-[#E2E5E1] px-4 py-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-2xl font-semibold font-mono tabular-nums text-[#10241C] leading-none">
                          {kpis.aFinaliser}
                        </p>
                        <p className="text-xs text-[#555F5A] mt-1.5">
                          À traiter
                        </p>
                      </div>
                      <Clock
                        className="h-5 w-5 text-[#D63B1E] shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                )}

                {/* Filtres */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="filter-domain"
                        className="text-xs font-medium text-[#10241C]"
                      >
                        Domaine
                      </label>
                      <select
                        id="filter-domain"
                        value={filters.domain}
                        onChange={(e) =>
                          void applyFilters({
                            ...filters,
                            domain: e.target.value as ContributionDomainId | "",
                          })
                        }
                        className="h-10 rounded-[12px] border border-[#DCE1DC] bg-white px-3 text-xs sm:text-sm text-[#10241C] cursor-pointer"
                      >
                        <option value="">Tous les domaines</option>
                        {SPONTANEOUS_EXPERTISES.map((d) => (
                          <option key={d.id} value={d.id}>
                            {getDomainShortLabel(d.id)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="filter-status"
                        className="text-xs font-medium text-[#10241C]"
                      >
                        Statut
                      </label>
                      <select
                        id="filter-status"
                        value={filters.status}
                        onChange={(e) =>
                          void applyFilters({
                            ...filters,
                            status: e.target.value as ApplicationStatus | "",
                          })
                        }
                        className="h-10 rounded-[12px] border border-[#DCE1DC] bg-white px-3 text-xs sm:text-sm text-[#10241C] cursor-pointer"
                      >
                        <option value="">Tous les statuts</option>
                        {ALL_OFFICIAL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getStatusLabel(st)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowMoreFilters((v) => !v)}
                        className={cn(
                          "h-10 px-4 rounded-[12px] border text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap",
                          showMoreFilters
                            ? "bg-[#10241C] text-white border-[#10241C]"
                            : "bg-white text-[#10241C] border-[#10241C]/25 hover:bg-[#E8EFEA]",
                        )}
                      >
                        <SlidersHorizontal
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Plus de filtres</span>
                      </button>
                      {(filters.domain ||
                        filters.status ||
                        filters.mode ||
                        filters.search) && (
                        <button
                          type="button"
                          onClick={() => void applyFilters(DEFAULT_FILTERS)}
                          className="text-xs font-medium text-[#555F5A] hover:text-[#10241C] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                        >
                          Effacer
                        </button>
                      )}
                    </div>
                  </div>

                  {showMoreFilters && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[16px] bg-[#EFECE2]/65 p-3.5">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="filter-mode"
                          className="text-xs font-medium text-[#10241C]"
                        >
                          Ville / mode de collaboration
                        </label>
                        <select
                          id="filter-mode"
                          value={filters.mode}
                          onChange={(e) =>
                            void applyFilters({
                              ...filters,
                              mode: e.target.value as CollaborationMode | "",
                            })
                          }
                          className="h-10 rounded-[12px] border border-[#DCE1DC] bg-white px-3 text-xs sm:text-sm text-[#10241C] cursor-pointer"
                        >
                          <option value="">Tous les modes</option>
                          {COLLABORATION_MODES.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="filter-sort"
                          className="text-xs font-medium text-[#10241C]"
                        >
                          Tri
                        </label>
                        <select
                          id="filter-sort"
                          value={filters.sortBy}
                          onChange={(e) =>
                            void applyFilters({
                              ...filters,
                              sortBy: e.target
                                .value as InternalApplicationFilters["sortBy"],
                            })
                          }
                          className="h-10 rounded-[12px] border border-[#DCE1DC] bg-white px-3 text-xs sm:text-sm text-[#10241C] cursor-pointer"
                        >
                          <option value="recent">Plus récentes</option>
                          <option value="oldest">Plus anciennes</option>
                          <option value="name">Nom (A → Z)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Barre de recherche */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="relative flex-1 max-w-md">
                      <Search
                        className="h-4 w-4 text-[#555F5A] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={filters.search}
                        onChange={(e) =>
                          void applyFilters({
                            ...filters,
                            search: e.target.value,
                          })
                        }
                        placeholder="Rechercher un candidat (nom, référence, domaine…)"
                        aria-label="Rechercher une candidature"
                        className="w-full h-10 pl-10 pr-4 rounded-full border border-[#DCE1DC] bg-white text-sm text-[#10241C] placeholder:text-[#8A948E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
                      />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#555F5A]">
                      {applications.length} candidature
                      {applications.length > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {/* Liste vide après filtres */}
                {applications.length === 0 ? (
                  <PrivateEmptyState
                    title="Aucun résultat pour ces critères"
                    description="Essayez d’élargir vos filtres de domaine, de statut ou votre recherche textuelle."
                    actionLabel="Réinitialiser les filtres"
                    onAction={() => void applyFilters(DEFAULT_FILTERS)}
                  />
                ) : (
                  <>
                    {/* Table desktop */}
                    <div className="hidden md:block rounded-[20px] border border-[#E2E5E1] bg-white overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#FBFBF9] border-b border-[#EFECE2] text-xs font-medium text-[#555F5A]">
                            <th className="py-3 px-4">Candidat</th>
                            <th className="py-3 px-3">Domaine</th>
                            <th className="py-3 px-3">Statut</th>
                            <th className="py-3 px-3">Dernière mise à jour</th>
                            <th className="py-3 px-4 text-right w-12">
                              <span className="sr-only">Actions</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFECE2] text-sm">
                          {paginatedApps.map((app) => {
                            const isSelected = app.id === selectedId;
                            return (
                              <tr
                                key={app.id}
                                onClick={() => void handleSelectRow(app.id)}
                                className={cn(
                                  "cursor-pointer transition-colors",
                                  isSelected
                                    ? "bg-[#E8EFEA]/75"
                                    : "hover:bg-[#FBFBF9]",
                                )}
                              >
                                <td className="py-3 px-4">
                                  <p className="font-medium text-[#10241C] leading-snug">
                                    {app.fullName}
                                  </p>
                                  <p className="text-[11px] font-mono tabular-nums text-[#555F5A]">
                                    {app.reference} ·{" "}
                                    {getModeLabel(app.collaborationMode)}
                                  </p>
                                </td>
                                <td className="py-3 px-3 text-xs text-[#35443C]">
                                  {getDomainShortLabel(app.expertiseFamily)}
                                </td>
                                <td className="py-3 px-3">
                                  <StatusBadge status={app.status} compact />
                                </td>
                                <td className="py-3 px-3 text-xs font-mono tabular-nums text-[#555F5A] whitespace-nowrap">
                                  {app.lastUpdatedAt}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void handleSelectRow(app.id);
                                    }}
                                    aria-label={`Ouvrir le dossier de ${app.fullName}`}
                                    className="h-8 w-8 rounded-full hover:bg-black/5 inline-flex items-center justify-center text-[#555F5A] cursor-pointer"
                                  >
                                    <MoreHorizontal
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Cartes empilées mobile (320px–767px, zéro overflow horizontal) */}
                    <div className="md:hidden space-y-2.5">
                      {paginatedApps.map((app) => {
                        const isSelected = app.id === selectedId;
                        return (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => void handleSelectRow(app.id)}
                            className={cn(
                              "w-full text-left rounded-[18px] border p-4 space-y-2.5 transition-colors cursor-pointer",
                              isSelected
                                ? "bg-[#E8EFEA]/80 border-[#10241C]/25"
                                : "bg-white border-[#E2E5E1]",
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-medium text-[#10241C] truncate">
                                  {app.fullName}
                                </p>
                                <p className="text-xs font-mono tabular-nums text-[#555F5A]">
                                  {app.reference}
                                </p>
                              </div>
                              <span className="text-[11px] font-mono tabular-nums text-[#555F5A] shrink-0">
                                {app.lastUpdatedAt}
                              </span>
                            </div>
                            <p className="text-xs text-[#35443C]">
                              {getDomainShortLabel(app.expertiseFamily)} ·{" "}
                              {getModeLabel(app.collaborationMode)}
                            </p>
                            <div>
                              <StatusBadge status={app.status} compact />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="text-xs text-[#555F5A]">
                        Page{" "}
                        <span className="font-mono tabular-nums">
                          {safePage}
                        </span>{" "}
                        sur{" "}
                        <span className="font-mono tabular-nums">
                          {totalPages}
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={safePage <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          aria-label="Page précédente"
                          className="px-2.5 min-h-[34px]"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        {Array.from(
                          { length: totalPages },
                          (_, idx) => idx + 1,
                        ).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPage(p)}
                            aria-current={p === safePage ? "page" : undefined}
                            className={cn(
                              "h-8.5 w-8.5 rounded-[10px] text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer",
                              p === safePage
                                ? "bg-[#10241C] text-white"
                                : "bg-white border border-[#DCE1DC] text-[#10241C] hover:bg-[#E8EFEA]",
                            )}
                          >
                            {p}
                          </button>
                        ))}
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={safePage >= totalPages}
                          onClick={() =>
                            setPage((p) => Math.min(totalPages, p + 1))
                          }
                          aria-label="Page suivante"
                          className="px-2.5 min-h-[34px]"
                        >
                          <ChevronRight
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </main>

          {/* Panneau latéral droit (desktop xl+) */}
          {activeNav === "candidatures" && !overrideView && (
            <aside
              aria-label="Fiche détaillée de la candidature"
              className="hidden xl:block w-[420px] 2xl:w-[460px] shrink-0 sticky top-16 h-[calc(100vh-4rem)] bg-white"
            >
              <InternalDetailDrawer
                key={selectedDetail?.id ?? "empty-desktop"}
                detail={selectedDetail}
                loading={detailLoading}
                activeTab={detailTab}
                onTabChange={setDetailTab}
                onClose={() => {
                  setSelectedId(null);
                  setSelectedDetail(null);
                }}
                onUpdateStatus={handleUpdateStatus}
                statusOptions={statusOptions}
                onAddPrivateNote={handleAddPrivateNote}
                onSendOfficialMessage={handleSendOfficialMessage}
                onCreateEvaluation={handleCreateEvaluation}
                onUpdateEvaluationStatus={handleUpdateEvaluationStatus}
                onAddEvaluationObservation={handleAddEvaluationObservation}
                onCreateInformationRequest={handleCreateInformationRequest}
                onRemindInformationRequest={handleRemindInformationRequest}
                onCloseInformationRequest={handleCloseInformationRequest}
                canApplyFinalDecision={operator?.role === "DECISION_MAKER"}
              />
            </aside>
          )}
        </div>
      </div>

      {/* Tiroir fiche dossier responsive (< xl) */}
      {drawerOpenOnMobile && activeNav === "candidatures" && !overrideView && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fiche détaillée de la candidature"
          className="fixed inset-0 z-50 xl:hidden flex justify-end"
        >
          <div
            className="absolute inset-0 bg-[#10241C]/50 backdrop-blur-[2px]"
            onClick={() => setDrawerOpenOnMobile(false)}
          />
          <div className="relative z-10 w-full max-w-[500px] h-full bg-white shadow-2xl">
            <InternalDetailDrawer
              key={selectedDetail?.id ?? "empty-mobile"}
              detail={selectedDetail}
              loading={detailLoading}
              activeTab={detailTab}
              onTabChange={setDetailTab}
              onClose={() => setDrawerOpenOnMobile(false)}
              onUpdateStatus={handleUpdateStatus}
              statusOptions={statusOptions}
              onAddPrivateNote={handleAddPrivateNote}
              onSendOfficialMessage={handleSendOfficialMessage}
              onCreateEvaluation={handleCreateEvaluation}
              onUpdateEvaluationStatus={handleUpdateEvaluationStatus}
              onAddEvaluationObservation={handleAddEvaluationObservation}
              onCreateInformationRequest={handleCreateInformationRequest}
              onRemindInformationRequest={handleRemindInformationRequest}
              onCloseInformationRequest={handleCloseInformationRequest}
              canApplyFinalDecision={operator?.role === "DECISION_MAKER"}
            />
          </div>
        </div>
      )}
    </div>
  );
}
