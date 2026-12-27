"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { createEmptyDraft, loadDraft } from "@/lib/api/monarque-portal-api";
import {
  ApplicationDraft,
  ApplicationKind,
  ContributionDomainId,
  PortalView,
  SubmissionResult,
} from "@/types/portal";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { PortalFooter } from "@/components/portal/PortalFooter";
import { HomeView } from "@/components/portal/HomeView";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { CONTRIBUTION_DOMAINS } from "@/data/portal-content";

function DynamicViewFallback({ label }: { label: string }) {
  return (
    <div
      className="mq-container flex min-h-[50vh] items-center justify-center py-20"
      aria-live="polite"
    >
      <p className="text-sm text-[#555F5A]">{label}</p>
    </div>
  );
}

const ApplicationWizardView = dynamic(
  () =>
    import("@/components/portal/ApplicationWizardView").then(
      (module) => module.ApplicationWizardView,
    ),
  {
    ssr: false,
    loading: () => <DynamicViewFallback label="Chargement du formulaire…" />,
  },
);
const ConfirmationView = dynamic(
  () =>
    import("@/components/portal/ConfirmationView").then(
      (module) => module.ConfirmationView,
    ),
  {
    ssr: false,
    loading: () => (
      <DynamicViewFallback label="Préparation de la confirmation…" />
    ),
  },
);
const TrackingView = dynamic(
  () =>
    import("@/components/portal/TrackingView").then(
      (module) => module.TrackingView,
    ),
  {
    ssr: false,
    loading: () => <DynamicViewFallback label="Chargement du suivi…" />,
  },
);

export interface MonarquePortalAppProps {
  initialView?: PortalView;
}

function publicRouteForView(view: PortalView): string {
  if (view === "apply") return "/candidature";
  if (view === "tracking") return "/suivre-dossier";
  return "/";
}

export function MonarquePortalApp({
  initialView = "home",
}: MonarquePortalAppProps) {
  const [view, setView] = useState<PortalView>(initialView);
  const [draft, setDraft] = useState<ApplicationDraft>(() =>
    createEmptyDraft(),
  );
  const [hasActiveDraft, setHasActiveDraft] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<SubmissionResult | null>(null);
  const [trackingReference, setTrackingReference] = useState("");
  const draftInteractionRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedKind = params.get("type");
    const requestedDomain = params.get("domaine");
    const validRequestedKind: ApplicationKind | undefined =
      requestedKind === "ciblee" || requestedKind === "spontanee"
        ? requestedKind
        : undefined;
    const routeApplicationOptions =
      window.location.pathname === "/candidature" &&
      (validRequestedKind || requestedDomain)
        ? {
            kind: validRequestedKind,
            domain: CONTRIBUTION_DOMAINS.some(
              ({ id }) => id === requestedDomain,
            )
              ? (requestedDomain as ContributionDomainId)
              : undefined,
          }
        : null;
    const applyRouteOptions = (base: ApplicationDraft): ApplicationDraft => {
      if (!routeApplicationOptions) return base;
      return {
        ...base,
        collaboration: {
          ...base.collaboration,
          applicationKind:
            routeApplicationOptions.kind ?? base.collaboration.applicationKind,
          targetNeedId:
            routeApplicationOptions.domain ?? base.collaboration.targetNeedId,
        },
      };
    };

    let mounted = true;
    loadDraft()
      .then((existing) => {
        if (!mounted || draftInteractionRef.current) return;
        if (existing) {
          const restored = applyRouteOptions(existing);
          setDraft(restored);
          setHasActiveDraft(Boolean(restored.draftId));
          trackAnalyticsEvent("application_draft_resumed", {
            step: restored.currentStep,
          });
        } else if (routeApplicationOptions) {
          setDraft((current) => applyRouteOptions(current));
        }
      })
      .catch(() => {
        // Aucun brouillon restaurable.
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const requestedView = new URLSearchParams(window.location.search).get(
      "view",
    );
    if (requestedView === "apply" || requestedView === "tracking") {
      setView(requestedView);
      window.history.replaceState({}, "", publicRouteForView(requestedView));
    }

    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === "/candidature") setView("apply");
      else if (path === "/suivre-dossier") setView("tracking");
      else if (path === "/") setView("home");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleNavigate = (nextView: PortalView, sectionId?: string) => {
    trackAnalyticsEvent("portal_view", {
      view: nextView,
      ...(sectionId ? { section: sectionId } : {}),
    });
    setView(nextView);

    if (nextView === "home" && sectionId) {
      window.history.pushState({}, "", `/#${sectionId}`);
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          el?.scrollIntoView({ behavior: "smooth" });
        }, 60);
      });
      return;
    }

    if (nextView !== "tracking") {
      setTrackingReference("");
    }
    window.history.pushState({}, "", publicRouteForView(nextView));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartApplication = (options?: {
    domain?: ContributionDomainId;
    kind?: ApplicationKind;
  }) => {
    draftInteractionRef.current = true;
    const kind = options?.kind ?? draft.collaboration.applicationKind;
    trackAnalyticsEvent("cta_click", {
      cta: "application",
      application_kind: kind,
    });
    trackAnalyticsEvent("application_start", { application_kind: kind });
    if (options?.domain || options?.kind) {
      setDraft((prev) => ({
        ...prev,
        collaboration: {
          ...prev.collaboration,
          applicationKind: options.kind ?? prev.collaboration.applicationKind,
          targetNeedId: options.domain ?? prev.collaboration.targetNeedId,
        },
        currentStep: prev.draftId ? prev.currentStep : 1,
      }));
    }
    setView("apply");
    const params = new URLSearchParams();
    if (options?.domain) params.set("domaine", options.domain);
    if (options?.kind) params.set("type", options.kind);
    const query = params.toString();
    window.history.pushState(
      {},
      "",
      `${publicRouteForView("apply")}${query ? `?${query}` : ""}`,
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDraftChange = (updated: ApplicationDraft) => {
    draftInteractionRef.current = true;
    setDraft(updated);
    setHasActiveDraft(
      Boolean(
        updated.draftId ||
        updated.identity.fullName.trim() ||
        updated.identity.email.trim() ||
        updated.proposal.title.trim() ||
        updated.documents.length > 0,
      ),
    );
  };

  const handleSubmitted = (result: SubmissionResult) => {
    setSubmissionResult(result);
    setDraft(createEmptyDraft());
    setHasActiveDraft(false);
    setView("confirmation");
  };

  const handleTrackReference = (reference: string) => {
    setTrackingReference(reference);
    setView("tracking");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBF9] text-[#10241C]">
      <PortalHeader
        activeView={view}
        onNavigate={handleNavigate}
        hasDraft={hasActiveDraft}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            {view === "home" && (
              <HomeView
                onStartApplication={handleStartApplication}
                onOpenTracking={() => handleNavigate("tracking")}
                onOpenProcess={() => window.location.assign("/parcours")}
                onOpenPrivacy={() => window.location.assign("/confidentialite")}
                hasDraft={hasActiveDraft}
              />
            )}

            {view === "apply" && (
              <ApplicationWizardView
                draft={draft}
                onDraftChange={handleDraftChange}
                onSubmitted={handleSubmitted}
                onCancelToHome={() => handleNavigate("home")}
              />
            )}

            {view === "confirmation" && submissionResult && (
              <ConfirmationView
                result={submissionResult}
                onTrackReference={handleTrackReference}
                onReturnHome={() => handleNavigate("home")}
              />
            )}

            {view === "tracking" && (
              <TrackingView
                key={trackingReference || "tracking-empty"}
                initialReference={trackingReference}
                onStartOrResumeApplication={() => handleStartApplication()}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <PortalFooter onNavigate={handleNavigate} />
    </div>
  );
}
