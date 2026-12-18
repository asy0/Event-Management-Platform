import { randomUUID } from "node:crypto";
import { AppError, mapDbError } from "@/domain/errors";
import { normalizeEmail, normalizeText, passwordIssue } from "@/domain/text";
import { sql } from "@/lib/db";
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

export async function loginOrganizer(body: unknown): Promise<OrganizerProfile> {
  const data = fields(body);
  const email = normalizeEmail(data?.email);
  const password = typeof data?.password === "string" ? data.password : "";
  if (!email || !password) {
    throw new AppError(400, "VALIDATION", "E-Mail und Passwort werden benötigt.");
  }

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
    throw new AppError(401, "INVALID_CREDENTIALS", "E-Mail oder Passwort ist falsch.");
  }
  return { id: organizer.id, name: organizer.name, email: organizer.email };
}
