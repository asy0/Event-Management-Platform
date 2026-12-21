import { randomUUID } from "node:crypto";
import { AppError, mapDbError } from "@/domain/errors";
import { normalizeEmail, normalizeText, passwordIssue } from "@/domain/text";
import { sql, withTransaction } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export type OrganizerProfile = {
  id: string;
  name: string;
  email: string;
};

let dummyHash: string | undefined;

async function dummyPasswordHash(): Promise<string> {
  dummyHash ??= await hashPassword("catchup-not-a-password");
  return dummyHash;
}

function fields(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
}

export async function registerOrganizer(body: unknown): Promise<OrganizerProfile> {
  const data = fields(body);
  const name = normalizeText(data?.name, 2, 100);
  const email = normalizeEmail(data?.email);
  const issue = passwordIssue(data?.password);

  if (!name) {
    throw new AppError(400, "VALIDATION", "Der Name braucht 2 bis 100 Zeichen.");
  }
  if (!email) {
    throw new AppError(400, "VALIDATION", "Gib eine gültige E-Mail-Adresse an.");
  }
  if (issue) throw new AppError(400, "VALIDATION", issue);

  const id = randomUUID();
  try {
    await sql(
      `insert into organizers (id, name, email, password_hash)
       values ($1, $2, $3, $4)`,
      [id, name, email, await hashPassword(data?.password as string)],
    );
  } catch (error) {
    throw mapDbError(error);
  }
  return { id, name, email };
}

const REGISTRATION_PER_CLIENT = 10;
const REGISTRATION_TOTAL = 60;

export async function assertRegistrationAllowed(client: string): Promise<void> {
  const rows = await sql<{ client_count: number; total_count: number }>(
    `select
       count(*) filter (where client_key = $1)::int as client_count,
       count(*)::int as total_count
     from registration_attempts
     where created_at > now() - interval '1 hour'`,
    [client],
  );
  const counts = rows[0];
  if (
    (counts?.client_count ?? 0) >= REGISTRATION_PER_CLIENT ||
    (counts?.total_count ?? 0) >= REGISTRATION_TOTAL
  ) {
    throw new AppError(
      429,
      "REGISTRATION_LIMITED",
      "Zu viele neue Konten. Bitte in einer Stunde noch einmal versuchen.",
    );
  }
}

export async function recordRegistrationAttempt(client: string): Promise<void> {
  await sql(
    "insert into registration_attempts (id, client_key) values ($1, $2)",
    [randomUUID(), client],
  );
}

const LOGIN_FAILURE_LIMIT = 5;
const LOGIN_LOCK_MINUTES = 15;

async function assertLoginOpen(email: string): Promise<void> {
  const rows = await sql<{ locked_until: Date | string | null }>(
    `select locked_until
     from login_failures
     where email = $1`,
    [email],
  );
  const lockedUntil = rows[0]?.locked_until;
  if (lockedUntil && new Date(lockedUntil).getTime() > Date.now()) {
    throw new AppError(
      429,
      "LOGIN_LOCKED",
      "Zu viele Fehlversuche. Bitte in 15 Minuten noch einmal versuchen.",
    );
  }
}

async function recordLoginFailure(email: string): Promise<void> {
  await sql(
    `insert into login_failures (email, failures, locked_until, updated_at)
     values ($1, 1, null, now())
     on conflict (email) do update
       set failures = case
             when login_failures.locked_until is not null
              and login_failures.locked_until <= now()
             then 1
             else login_failures.failures + 1
           end,
           locked_until = case
             when (
               case
                 when login_failures.locked_until is not null
                  and login_failures.locked_until <= now()
                 then 1
                 else login_failures.failures + 1
               end
             ) >= $2
             then now() + ($3 * interval '1 minute')
             else null
           end,
           updated_at = now()`,
    [email, LOGIN_FAILURE_LIMIT, LOGIN_LOCK_MINUTES],
  );
}

async function clearLoginFailures(email: string): Promise<void> {
  await sql("delete from login_failures where email = $1", [email]);
}

export async function loginOrganizer(body: unknown): Promise<OrganizerProfile> {
  const data = fields(body);
  const email = normalizeEmail(data?.email);
  const password = typeof data?.password === "string" ? data.password : "";
  if (!email || !password) {
    throw new AppError(400, "VALIDATION", "E-Mail und Passwort werden benötigt.");
  }

  await assertLoginOpen(email);

  const rows = await sql<OrganizerProfile & { password_hash: string }>(
    `select id, name, email, password_hash
     from organizers
     where email = $1`,
    [email],
  );
  const organizer = rows[0];
  const passwordHash = organizer?.password_hash ?? (await dummyPasswordHash());
  const matches = await verifyPassword(password, passwordHash);
  if (!organizer || !matches) {
    await recordLoginFailure(email);
    await assertLoginOpen(email);
    throw new AppError(401, "INVALID_CREDENTIALS", "E-Mail oder Passwort ist falsch.");
  }
  await clearLoginFailures(email);
  return { id: organizer.id, name: organizer.name, email: organizer.email };
}

export async function deleteOrganizerAccount(
  organizerId: string,
  body: unknown,
): Promise<void> {
  const data = fields(body);
  const password = typeof data?.password === "string" ? data.password : "";
  if (!password) {
    throw new AppError(400, "VALIDATION", "Zum Löschen wird das Passwort benötigt.");
  }

  const rows = await sql<{ email: string; password_hash: string }>(
    "select email, password_hash from organizers where id = $1",
    [organizerId],
  );
  const organizer = rows[0];
  if (!organizer || !(await verifyPassword(password, organizer.password_hash))) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Das Passwort ist falsch.");
  }

  await withTransaction(async (query) => {
    await query(
      `delete from waitlist_entries
       where event_id in (select id from events where organizer_id = $1)`,
      [organizerId],
    );
    await query(
      `delete from registrations
       where event_id in (select id from events where organizer_id = $1)`,
      [organizerId],
    );
    await query("delete from events where organizer_id = $1", [organizerId]);
    await query("delete from login_failures where email = $1", [organizer.email]);
    await query("delete from organizers where id = $1", [organizerId]);
  });
}
