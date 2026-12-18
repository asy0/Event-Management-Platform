import { randomBytes } from "node:crypto";
import { AppError } from "@/domain/errors";
import { sql } from "@/lib/db";

export const SESSION_COOKIE = "catchup_session";
const WEEK_SECONDS = 60 * 60 * 24 * 7;

export type SessionOrganizer = {
  id: string;
  name: string;
  email: string;
};

export function sessionIdFromRequest(req: Request): string | undefined {
  const header = req.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) {
      const value = rest.join("=");
      return value || undefined;
    }
  }
  return undefined;
}

export async function organizerFromSession(
  sessionId: string | undefined,
): Promise<SessionOrganizer | null> {
  if (!sessionId || sessionId.length < 20 || sessionId.length > 200) return null;
  const rows = await sql<SessionOrganizer>(
    `select o.id, o.name, o.email
     from sessions s
     join organizers o on o.id = s.organizer_id
     where s.id = $1 and s.expires_at > now()`,
    [sessionId],
  );
  return rows[0] ?? null;
}

export async function requireOrganizer(req: Request): Promise<SessionOrganizer> {
  const organizer = await organizerFromSession(sessionIdFromRequest(req));
  if (!organizer) {
    throw new AppError(401, "UNAUTHENTICATED", "Bitte melde dich an.");
  }
  return organizer;
}

export async function replaceSession(organizerId: string): Promise<string> {
  const id = randomBytes(32).toString("base64url");
  await sql("delete from sessions where organizer_id = $1 or expires_at <= now()", [
    organizerId,
  ]);
  await sql(
    `insert into sessions (id, organizer_id, expires_at)
     values ($1, $2, now() + interval '7 days')`,
    [id, organizerId],
  );
  return id;
}

export async function destroySession(sessionId: string | undefined): Promise<void> {
  if (!sessionId) return;
  await sql("delete from sessions where id = $1", [sessionId]);
}

export function cookieSecure(req: Request): boolean {
  const forwarded = req.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0]?.trim() === "https";
  return new URL(req.url).protocol === "https:";
}

export function sessionCookieHeader(sessionId: string, req: Request): string {
  const secure = cookieSecure(req) ? "; Secure" : "";
  return `${SESSION_COOKIE}=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${WEEK_SECONDS}${secure}`;
}

export function clearCookieHeader(req: Request): string {
  const secure = cookieSecure(req) ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
