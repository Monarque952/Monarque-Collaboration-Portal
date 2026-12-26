"use client";

import { useEffect, useState } from "react";
import {
  getAnalyticsConsent,
  isAnalyticsConfigured,
  setAnalyticsConsent,
} from "@/lib/analytics";

const COOKIE_NOTICE_NAME = "mc_cookie_notice";
const COOKIE_NOTICE_MAX_AGE = 180 * 24 * 60 * 60;

function hasCookieNoticeChoice(): boolean {
  return document.cookie
    .split(";")
    .map((part) => part.trim())
    .some((part) => part.startsWith(COOKIE_NOTICE_NAME + "="));
}

function rememberCookieNotice(): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = [
    COOKIE_NOTICE_NAME + "=acknowledged",
    "Max-Age=" + COOKIE_NOTICE_MAX_AGE,
    "Path=/",
    "SameSite=Lax",
    secure,
  ].join("; ");
}

export function CookieNotice() {
  const [isVisible, setIsVisible] = useState(false);
  const analyticsEnabled = isAnalyticsConfigured();

  useEffect(() => {
    setIsVisible(
      !hasCookieNoticeChoice() ||
        (analyticsEnabled && getAnalyticsConsent() === null),
    );
  }, [analyticsEnabled]);

  if (!isVisible) return null;

  return (
    <aside
      role="status"
      aria-label="Information sur les cookies"
      className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[min(460px,calc(100vw-2rem))]"
    >
      <div className="rounded-[22px] border border-[#D7E2D9] bg-white/95 p-5 shadow-[0_18px_50px_rgba(16,36,28,0.18)] backdrop-blur">
        <p className="text-sm font-medium text-[#10241C]">
          {analyticsEnabled
            ? "Cookies nécessaires et mesure d’audience"
            : "Cookies nécessaires au fonctionnement"}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[#555F5A]">
          {analyticsEnabled
            ? "Les cookies techniques sont nécessaires à la sauvegarde d’un brouillon, à la sécurité des sessions et à l’accès à votre dossier. Avec votre accord, une mesure d’audience anonyme nous aide à améliorer les pages et le parcours de candidature. Elle ne sert ni à la publicité, ni au profilage, ni à la revente de données."
            : "Ce portail utilise uniquement des cookies techniques nécessaires à la sauvegarde d’un brouillon, à la sécurité des sessions et à l’accès à votre dossier. Ils ne servent ni à la publicité, ni au profilage, ni au suivi commercial. Vous pouvez poursuivre votre navigation ; ces cookies peuvent être utilisés lorsqu’ils sont nécessaires au service demandé."}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              rememberCookieNotice();
              if (analyticsEnabled) setAnalyticsConsent("granted");
              setIsVisible(false);
            }}
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#10241C] px-4 text-xs font-medium text-white transition-colors hover:bg-[#245E3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10241C]"
          >
            {analyticsEnabled ? "Autoriser la mesure" : "J’ai compris"}
          </button>
          {analyticsEnabled && (
            <button
              type="button"
              onClick={() => {
                rememberCookieNotice();
                setAnalyticsConsent("denied");
                setIsVisible(false);
              }}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#C9D4CC] px-4 text-xs font-medium text-[#10241C] transition-colors hover:bg-[#F3F7F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10241C]"
            >
              Refuser la mesure
            </button>
          )}
          <a
            href="/cookies"
            className="text-xs font-medium text-[#245E3B] underline underline-offset-2 hover:text-[#10241C]"
          >
            Lire la politique des cookies
          </a>
        </div>
      </div>
    </aside>
  );
}
