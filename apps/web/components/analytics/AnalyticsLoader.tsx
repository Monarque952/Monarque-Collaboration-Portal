"use client";

import { useEffect, useState } from "react";
import {
  getAnalyticsConsent,
  isAnalyticsConfigured,
  markAnalyticsReady,
  trackAnalyticsPageview,
} from "@/lib/analytics";

const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const SCRIPT_URL = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
const DOMAINS = (process.env.NEXT_PUBLIC_UMAMI_DOMAINS ?? "")
  .split(",")
  .map((domain) => domain.trim())
  .filter(Boolean);

export function AnalyticsLoader() {
  const [consent, setConsent] = useState(getAnalyticsConsent);

  useEffect(() => {
    const handleConsent = (event: Event) => {
      const customEvent = event as CustomEvent<"granted" | "denied">;
      setConsent(customEvent.detail);
    };

    window.addEventListener("mc:analytics-consent", handleConsent);
    return () =>
      window.removeEventListener("mc:analytics-consent", handleConsent);
  }, []);

  useEffect(() => {
    if (
      !isAnalyticsConfigured() ||
      consent !== "granted" ||
      !WEBSITE_ID ||
      !SCRIPT_URL ||
      window.location.pathname.startsWith("/interne") ||
      window.location.pathname.startsWith("/espace-candidat")
    ) {
      return;
    }

    if (document.querySelector("script[data-mc-umami]") || window.umami) {
      return;
    }

    let hostUrl: string;
    try {
      hostUrl = new URL(SCRIPT_URL).origin;
    } catch {
      return;
    }

    window.umamiConfig = {
      websiteId: WEBSITE_ID,
      hostUrl,
      autoTrack: false,
      autoPageview: false,
      domains: DOMAINS,
      doNotTrack: true,
      excludeSearch: true,
      excludeHash: true,
      performance: true,
    };

    const script = document.createElement("script");
    script.async = true;
    script.defer = true;
    script.src = SCRIPT_URL;
    script.dataset.websiteId = WEBSITE_ID;
    script.dataset.autoTrack = "false";
    script.dataset.autoPageview = "false";
    script.dataset.domains = DOMAINS.join(",");
    script.dataset.doNotTrack = "true";
    script.dataset.excludeSearch = "true";
    script.dataset.excludeHash = "true";
    script.dataset.performance = "true";
    script.dataset.mcUmami = "true";
    script.addEventListener("load", () => {
      markAnalyticsReady();
      trackAnalyticsPageview();
    });
    document.head.appendChild(script);
  }, [consent]);

  return null;
}
