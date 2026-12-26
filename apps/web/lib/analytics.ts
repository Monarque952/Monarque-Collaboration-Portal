export type AnalyticsConsent = "granted" | "denied" | null;

export type AnalyticsEventName =
  | "cta_click"
  | "portal_view"
  | "application_start"
  | "application_step_view"
  | "application_step_continue"
  | "application_validation_error"
  | "application_draft_saved"
  | "application_draft_resumed"
  | "application_file_upload_started"
  | "application_file_upload_succeeded"
  | "application_file_upload_failed"
  | "application_submit_attempted"
  | "application_submit_succeeded"
  | "application_submit_failed"
  | "tracking_search_attempted"
  | "tracking_search_succeeded"
  | "tracking_search_failed";

export type AnalyticsProperties = Record<string, string | number | boolean>;

export const ANALYTICS_CONSENT_COOKIE = "mc_analytics_consent";
const CONSENT_MAX_AGE = 180 * 24 * 60 * 60;

declare global {
  interface Window {
    umami?: {
      track: (
        eventName: string,
        properties?: Record<string, string | number | boolean>,
      ) => void;
    };
  }
}

export function isAnalyticsConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID &&
    process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
  );
}

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof document === "undefined") return null;

  const value = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ANALYTICS_CONSENT_COOKIE}=`))
    ?.slice(ANALYTICS_CONSENT_COOKIE.length + 1);

  return value === "granted" || value === "denied" ? value : null;
}

export function setAnalyticsConsent(consent: Exclude<AnalyticsConsent, null>) {
  if (typeof document === "undefined") return;

  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = [
    `${ANALYTICS_CONSENT_COOKIE}=${consent}`,
    `Max-Age=${CONSENT_MAX_AGE}`,
    "Path=/",
    "SameSite=Lax",
    secure,
  ].join("; ");

  window.dispatchEvent(
    new CustomEvent("mc:analytics-consent", { detail: consent }),
  );
}

export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  properties?: AnalyticsProperties,
): void {
  if (typeof window === "undefined" || getAnalyticsConsent() !== "granted") {
    return;
  }

  window.umami?.track(eventName, properties);
}
