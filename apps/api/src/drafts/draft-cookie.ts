import type { Request, Response } from "express";

export const DEFAULT_DRAFT_COOKIE = "mc_candidate_draft";
export const DRAFT_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export function readDraftToken(request: Request): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  const value = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${DEFAULT_DRAFT_COOKIE}=`))
    ?.slice(DEFAULT_DRAFT_COOKIE.length + 1);
  return value ? decodeURIComponent(value) : undefined;
}

export function setDraftCookie(
  response: Response,
  token: string,
  secure: boolean,
): void {
  const flags = [
    `${DEFAULT_DRAFT_COOKIE}=${encodeURIComponent(token)}`,
    `Max-Age=${DRAFT_MAX_AGE_SECONDS}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  response.setHeader("Set-Cookie", flags.join("; "));
}

export function clearDraftCookie(response: Response, secure: boolean): void {
  const flags = [
    `${DEFAULT_DRAFT_COOKIE}=`,
    "Max-Age=0",
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  response.setHeader("Set-Cookie", flags.join("; "));
}
