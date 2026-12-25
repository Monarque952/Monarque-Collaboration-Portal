import type { Request, Response } from "express";

export const CANDIDATE_SESSION_COOKIE = "mc_candidate_session";
const SESSION_COOKIE_MAX_AGE_SECONDS = 24 * 60 * 60;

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
  response.setHeader("Set-Cookie", flags.join("; "));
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
  response.setHeader("Set-Cookie", flags.join("; "));
}
