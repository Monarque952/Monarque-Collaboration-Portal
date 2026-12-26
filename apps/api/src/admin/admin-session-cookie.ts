import type { Request, Response } from "express";

export const ADMIN_SESSION_COOKIE = "mc_admin_session";
const ADMIN_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

type CookieRequest = Pick<Request, "headers">;

export function readAdminSessionToken(
  request: CookieRequest,
): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  const value = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`))
    ?.slice(ADMIN_SESSION_COOKIE.length + 1);
  return value ? decodeURIComponent(value) : undefined;
}

export function setAdminSessionCookie(
  response: Response,
  token: string,
  secure: boolean,
): void {
  const flags = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    `Max-Age=${ADMIN_SESSION_MAX_AGE_SECONDS}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  response.setHeader("Set-Cookie", flags.join("; "));
}

export function clearAdminSessionCookie(
  response: Response,
  secure: boolean,
): void {
  const flags = [
    `${ADMIN_SESSION_COOKIE}=`,
    "Max-Age=0",
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) flags.push("Secure");
  response.setHeader("Set-Cookie", flags.join("; "));
}
