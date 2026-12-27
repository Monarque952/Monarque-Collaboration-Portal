export type AnalyticsConsent = "granted" | "denied" | null;

export type AnalyticsEventName =
  | "cta_click"
  | "portal_view"
  | "application_start"
  | "application_step_view"
  | "application_step_continue"
  | "application_step_1_completed"
  | "application_step_2_completed"
  | "application_step_3_completed"
  | "application_validation_error"
  | "application_draft_saved"
  | "application_draft_resumed"
  | "application_file_upload_started"
  | "application_file_upload_succeeded"
  | "application_file_upload_failed"
  | "application_file_removed"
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
        eventName?: string,
        properties?: Record<string, string | number | boolean>,
      ) => void;
    };
    umamiConfig?: {
      websiteId?: string;
      hostUrl?: string;
      autoTrack?: boolean;
      autoPageview?: boolean;
      domains?: string[];
      doNotTrack?: boolean;
      excludeSearch?: boolean;
      excludeHash?: boolean;
      performance?: boolean;
    };
  }
}

type PendingAnalyticsAction =
  | {
      kind: "event";
      name: AnalyticsEventName;
      properties?: AnalyticsProperties;
    }
  | { kind: "pageview" };

const pendingActions: PendingAnalyticsAction[] = [];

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

function flushPendingActions(): void {
  if (typeof window === "undefined") return;

  if (getAnalyticsConsent() !== "granted") {
    pendingActions.length = 0;
    return;
  }

  if (!window.umami) return;

  const actions = pendingActions.splice(0, pendingActions.length);
  for (const action of actions) {
    if (action.kind === "pageview") {
      window.umami.track();
    } else {
      window.umami.track(action.name, action.properties);
    }
  }
}

export function markAnalyticsReady(): void {
  if (typeof window === "undefined") return;
  flushPendingActions();
  window.dispatchEvent(new Event("mc:analytics-ready"));
}

export function trackAnalyticsPageview(): void {
  if (typeof window === "undefined" || getAnalyticsConsent() !== "granted") {
    return;
  }

  if (window.umami) {
    window.umami.track();
    return;
  }

  if (pendingActions.length < 50) pendingActions.push({ kind: "pageview" });
}

export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  properties?: AnalyticsProperties,
): void {
  if (typeof window === "undefined" || getAnalyticsConsent() !== "granted") {
    return;
  }

  if (window.umami) {
    window.umami.track(eventName, properties);
    return;
  }

  if (pendingActions.length < 50) {
    pendingActions.push({ kind: "event", name: eventName, properties });
  }
}
