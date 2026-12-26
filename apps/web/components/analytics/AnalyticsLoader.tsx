"use client";

import { useEffect, useState } from "react";
import { getAnalyticsConsent, isAnalyticsConfigured } from "@/lib/analytics";

const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const SCRIPT_URL = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;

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

    const script = document.createElement("script");
    script.async = true;
    script.defer = true;
    script.src = SCRIPT_URL;
    script.dataset.websiteId = WEBSITE_ID;
    script.dataset.autoTrack = "true";
    script.dataset.doNotTrack = "true";
    script.dataset.excludeSearch = "true";
    script.dataset.mcUmami = "true";
    document.head.appendChild(script);
  }, [consent]);

  return null;
}
