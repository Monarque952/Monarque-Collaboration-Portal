import type { Request, Response } from "express";

export const CANDIDATE_SESSION_COOKIE = "mc_candidate_session";
export const CANDIDATE_REFERENCE_COOKIE = "mc_candidate_reference";
const SESSION_COOKIE_MAX_AGE_SECONDS = 24 * 60 * 60;

function appendCookie(response: Response, cookie: string): void {
  const current = response.getHeader("Set-Cookie");
  const cookies = Array.isArray(current)
    ? current.map(String)
    : current
      ? [String(current)]
      : [];
  response.setHeader("Set-Cookie", [...cookies, cookie]);
}

export function readCandidateSessionToken(
  request: Request,
): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  const value = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CANDIDATE_SESSION_COOKIE}=`))
    ?.slice(CANDIDATE_SESSION_COOKIE.length + 1);
  return value ? decodeURIComponent(value) : undefined;
}

export function setCandidateSessionCookie(
  response: Response,
  token: string,
  secure: boolean,
): void {
  const flags = [
    `${CANDIDATE_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    `Max-Age=${SESSION_COOKIE_MAX_AGE_SECONDS}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  appendCookie(response, flags.join("; "));
}

export function clearCandidateSessionCookie(
  response: Response,
  secure: boolean,
): void {
  const flags = [
    `${CANDIDATE_SESSION_COOKIE}=`,
    "Max-Age=0",
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  appendCookie(response, flags.join("; "));
}

export function readCandidateReference(request: Request): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  const value = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CANDIDATE_REFERENCE_COOKIE}=`))
    ?.slice(CANDIDATE_REFERENCE_COOKIE.length + 1);
  return value ? decodeURIComponent(value) : undefined;
}

export function setCandidateReferenceCookie(
  response: Response,
  reference: string,
  secure: boolean,
): void {
  const flags = [
    `${CANDIDATE_REFERENCE_COOKIE}=${encodeURIComponent(reference)}`,
    `Max-Age=${SESSION_COOKIE_MAX_AGE_SECONDS}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  appendCookie(response, flags.join("; "));
}

export function clearCandidateReferenceCookie(
  response: Response,
  secure: boolean,
): void {
  const flags = [
    `${CANDIDATE_REFERENCE_COOKIE}=`,
    "Max-Age=0",
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  appendCookie(response, flags.join("; "));
}
