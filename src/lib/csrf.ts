import { randomBytes, timingSafeEqual } from "node:crypto";
import { cookieSecure } from "@/lib/session";

export const CSRF_COOKIE = "catchup_csrf";
export const CSRF_HEADER = "x-catchup-csrf";
const WEEK_SECONDS = 60 * 60 * 24 * 7;
const TOKEN_SHAPE = /^[A-Za-z0-9_-]{32,}$/;

export function newCsrfToken(): string {
  return randomBytes(32).toString("base64url");
}

export function csrfCookieHeader(token: string, req: Request): string {
  const secure = cookieSecure(req) ? "; Secure" : "";
  return `${CSRF_COOKIE}=${token}; Path=/; SameSite=Lax; Max-Age=${WEEK_SECONDS}${secure}`;
}

export function csrfTokenFromRequest(req: Request): string | undefined {
  const header = req.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === CSRF_COOKIE) {
      const value = rest.join("=");
      return value || undefined;
    }
  }
  return undefined;
}

export function csrfTokensMatch(cookieToken: string | undefined, headerToken: string | null): boolean {
  if (!cookieToken || !headerToken) return false;
  if (!TOKEN_SHAPE.test(cookieToken) || !TOKEN_SHAPE.test(headerToken)) return false;
  const left = Buffer.from(cookieToken);
  const right = Buffer.from(headerToken);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
