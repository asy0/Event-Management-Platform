import { randomBytes } from "node:crypto";
import { passwordIssue } from "@/domain/text";
import { hashPassword } from "@/lib/password";
import { sql, withTransaction } from "@/lib/db";
import { zonedTimeToUtc } from "@/domain/time";
import { ORG, VIENNA_EVENTS } from "@/lib/vienna-events";

let pending: Promise<void> | null = null;

export function ensureDemo(): Promise<void> {
  if (process.env.NODE_ENV !== "development") return Promise.resolve();
  if (process.env.CATCHUP_DB === "memory") return Promise.resolve();
  pending ??= seedIfEmpty()
    .then(() => syncMissingViennaEvents())
    .catch((error: unknown) => {
      pending = null;
      throw error;
    });
  return pending;
}

function samplePassword(): string {
  const fromEnv = process.env.CATCHUP_DEMO_PASSWORD?.trim() ?? "";
  if (passwordIssue(fromEnv) === null) return fromEnv;
  return `Lokal${randomBytes(12).toString("hex")}`;
}

async function seedIfEmpty(): Promise<void> {
  const existing = await sql<{ n: number | string }>(
    "select count(*)::int as n from organizers",
  );
  if (Number(existing[0]?.n ?? 0) > 0) return;

  const passwordHash = await hashPassword(samplePassword());
  await withTransaction(async (query) => {
    await query("select pg_advisory_xact_lock(404040)");
    const again = await query<{ n: number | string }>(
      "select count(*)::int as n from organizers",
    );
    if (Number(again[0]?.n ?? 0) > 0) return;

    await query(
      `insert into organizers (id, name, email, password_hash) values
       ($1, 'Maria Berger', 'maria.berger@atelier-nord.example', $9),
       ($2, 'Jonas Leitner', 'jonas.leitner@laufgruppe.example', $9),
       ($3, 'Musikschulen der Stadt Wien', 'musikschulen@wien.example', $9),
       ($4, 'WUK', 'programm@wuk.example', $9),
       ($5, 'Mozarthaus Vienna', 'events@mozarthaus.example', $9),
       ($6, 'mumok', 'programm@mumok.example', $9),
       ($7, 'ALBERTINA', 'besuch@albertina.example', $9),
       ($8, 'SHINKOKO', 'teehaus@shinkoko.example', $9)`,
      [
        ORG.maria,
        ORG.jonas,
        ORG.musik,
        ORG.wuk,
        ORG.mozart,
        ORG.mumok,
        ORG.albertina,
        ORG.shinkoko,
        passwordHash,
      ],
    );

    for (const item of VIENNA_EVENTS) {
      const start = zonedTimeToUtc(
        item.year,
        item.month,
        item.day,
        item.hour,
        item.minute,
        "Europe/Vienna",
      );
      const end = new Date(start.getTime() + item.hours * 60 * 60 * 1000);
      await query(
        `insert into events (
           id, organizer_id, title, description, location, category,
           starts_at, ends_at, capacity, status, price_euro, info_url
         ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'published', $10, $11)`,
        [
          item.id,
          item.organizerId,
          item.title,
          item.description,
          item.location,
          item.category,
          start.toISOString(),
          end.toISOString(),
          item.capacity,
          item.priceEuro,
          item.infoUrl,
        ],
      );
      for (let i = 1; i <= item.taken; i++) {
        await query(
          `insert into registrations (id, event_id, guest_name, guest_email)
           values ($1, $2, $3, $4)`,
          [
            crypto.randomUUID(),
            item.id,
            `Platz ${i}`,
            `platz-${item.id.slice(-4)}-${i}@gaeste.example`,
          ],
        );
      }
    }
  });
}

async function syncMissingViennaEvents(): Promise<void> {
  for (const item of VIENNA_EVENTS) {
    const found = await sql<{ id: string }>("select id from events where id = $1", [item.id]);
    if (found.length > 0) continue;
    const start = zonedTimeToUtc(
      item.year,
      item.month,
      item.day,
      item.hour,
      item.minute,
      "Europe/Vienna",
    );
    const end = new Date(start.getTime() + item.hours * 60 * 60 * 1000);
    await withTransaction(async (query) => {
      await query(
        `insert into events (
           id, organizer_id, title, description, location, category,
           starts_at, ends_at, capacity, status, price_euro, info_url
         ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'published', $10, $11)
         on conflict (id) do nothing`,
        [
          item.id,
          item.organizerId,
          item.title,
          item.description,
          item.location,
          item.category,
          start.toISOString(),
          end.toISOString(),
          item.capacity,
          item.priceEuro,
          item.infoUrl,
        ],
      );
      for (let i = 1; i <= item.taken; i++) {
        await query(
          `insert into registrations (id, event_id, guest_name, guest_email)
           values ($1, $2, $3, $4)`,
          [
            crypto.randomUUID(),
            item.id,
            `Platz ${i}`,
            `platz-${item.id.slice(-4)}-${i}@gaeste.example`,
          ],
        );
      }
    });
  }
}
