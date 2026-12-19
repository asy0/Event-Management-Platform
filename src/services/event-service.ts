import { randomUUID } from "node:crypto";
import { CATEGORIES, CATEGORY_LABELS, isCategory, type Category } from "@/domain/categories";
import {
  asDate,
  parseEventInput,
  toPublicEvent,
  type EventRow,
  type PublicEvent,
} from "@/domain/event";
import { AppError, mapDbError } from "@/domain/errors";
import {
  decideRegistration,
  guestAnswer,
  organizerNote,
  type RegistrationView,
  type WaitlistView,
} from "@/domain/registration";
import { isUuid, likeContains, normalizeEmail, normalizeText } from "@/domain/text";
import { sql, withTransaction, type Sql } from "@/lib/db";

const EVENT_COLUMNS = `
  e.id, e.title, e.description, e.location, e.category,
  e.starts_at, e.ends_at, e.capacity, e.status,
  e.closes_at, e.unlisted, e.guest_question,
  e.price_euro, e.info_url,
  e.organizer_id,
  o.name as organizer_name,
  coalesce(rc.n, 0)::int as confirmed_count
`;

const EVENT_FROM = `
  from events e
  join organizers o on o.id = e.organizer_id
  left join (
    select event_id, count(*)::int as n
    from registrations
    where status = 'confirmed'
    group by event_id
  ) rc on rc.event_id = e.id
`;

export type PriceFilter = "free" | "paid";

export function parseCatalogQuery(input: {
  q?: string | null;
  category?: string | null;
  price?: string | null;
  organizer?: string | string[] | null;
}): {
  q: string | null;
  category: Category | null;
  price: PriceFilter | null;
  organizers: string[];
} {
  const rawQuery = (input.q ?? "").trim();
  if (rawQuery.length > 80) {
    throw new AppError(400, "VALIDATION", "Der Suchbegriff ist zu lang.");
  }
  const rawCategory = (input.category ?? "").trim();
  let category: Category | null = null;
  if (rawCategory) {
    if (!isCategory(rawCategory)) {
      throw new AppError(400, "VALIDATION", "Diese Kategorie gibt es nicht.");
    }
    category = rawCategory;
  }
  const rawPrice = (input.price ?? "").trim();
  let price: PriceFilter | null = null;
  if (rawPrice) {
    if (rawPrice !== "free" && rawPrice !== "paid") {
      throw new AppError(400, "VALIDATION", "Dieser Preisfilter gibt es nicht.");
    }
    price = rawPrice;
  }
  const rawOrganizers = Array.isArray(input.organizer)
    ? input.organizer
    : input.organizer
      ? [input.organizer]
      : [];
  const organizers: string[] = [];
  const seen = new Set<string>();
  for (const value of rawOrganizers) {
    const id = value.trim();
    if (!id) continue;
    if (!isUuid(id)) {
      throw new AppError(400, "VALIDATION", "Diese Veranstalter-Kennung ist ungültig.");
    }
    if (seen.has(id)) continue;
    seen.add(id);
    organizers.push(id);
    if (organizers.length > 30) {
      throw new AppError(400, "VALIDATION", "Zu viele Veranstalter auf einmal.");
    }
  }
  return {
    q: rawQuery.length > 0 ? rawQuery : null,
    category,
    price,
    organizers,
  };
}

function categoryFromSearch(q: string | null): Category | null {
  if (!q) return null;
  const needle = q.trim().toLowerCase();
  if (!needle) return null;
  for (const item of CATEGORIES) {
    if (item === needle || CATEGORY_LABELS[item].toLowerCase() === needle) {
      return item;
    }
  }
  return null;
}

export async function listPublicEvents(input: {
  q?: string | null;
  category?: string | null;
  price?: string | null;
  organizer?: string | string[] | null;
}): Promise<PublicEvent[]> {
  const { q, category, price, organizers } = parseCatalogQuery(input);
  const categoryHit = categoryFromSearch(q);
  const organizerFilter =
    organizers.length === 0
      ? ""
      : `and e.organizer_id in (${organizers.map((_, index) => `$${index + 5}`).join(", ")})`;
  const rows = await sql<EventRow>(
    `select ${EVENT_COLUMNS}
     ${EVENT_FROM}
     where e.status = 'published'
       and e.unlisted = false
       and e.starts_at > now()
       and (
         $1::text is null
         or e.title ilike $1 escape '\\'
         or e.location ilike $1 escape '\\'
         or o.name ilike $1 escape '\\'
         or ($3::text is not null and e.category = $3)
       )
       and ($2::text is null or e.category = $2)
       and (
         $4::text is null
         or ($4 = 'free' and e.price_euro = 0)
         or ($4 = 'paid' and e.price_euro > 0)
       )
       ${organizerFilter}
     order by e.starts_at asc
     limit 100`,
    [q ? likeContains(q) : null, category, categoryHit, price, ...organizers],
  );
  return rows.map((row) => toPublicEvent(row));
}

export async function getPublicEvent(eventId: string): Promise<PublicEvent> {
  assertId(eventId);
  const rows = await sql<EventRow>(
    `select ${EVENT_COLUMNS}
     ${EVENT_FROM}
     where e.id = $1
       and e.status = 'published'
       and e.starts_at > now()`,
    [eventId],
  );
  const row = rows[0];
  if (!row) throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
  return toPublicEvent(row);
}

export async function listOwnEvents(organizerId: string): Promise<PublicEvent[]> {
  const rows = await sql<EventRow>(
    `select ${EVENT_COLUMNS}
     ${EVENT_FROM}
     where e.organizer_id = $1
     order by e.starts_at desc`,
    [organizerId],
  );
  return rows.map((row) => toPublicEvent(row));
}

export async function getOwnEvent(
  organizerId: string,
  eventId: string,
): Promise<PublicEvent> {
  assertId(eventId);
  const rows = await sql<EventRow>(
    `select ${EVENT_COLUMNS}
     ${EVENT_FROM}
     where e.id = $1 and e.organizer_id = $2`,
    [eventId, organizerId],
  );
  const row = rows[0];
  if (!row) throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
  return toPublicEvent(row);
}

export async function createEvent(
  organizerId: string,
  body: unknown,
  now = new Date(),
): Promise<PublicEvent> {
  const input = parseEventInput(body, now);
  const id = randomUUID();
  try {
    await sql(
      `insert into events (
         id, organizer_id, title, description, location, category,
         starts_at, ends_at, capacity, status, closes_at, unlisted, guest_question,
         price_euro, info_url
       ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'published', $10, $11, $12, $13, $14)`,
      [
        id,
        organizerId,
        input.title,
        input.description,
        input.location,
        input.category,
        input.startsAt.toISOString(),
        input.endsAt.toISOString(),
        input.capacity,
        input.closesAt ? input.closesAt.toISOString() : null,
        input.unlisted,
        input.guestQuestion,
        input.priceEuro,
        input.infoUrl,
      ],
    );
  } catch (error) {
    throw mapDbError(error);
  }
  return getOwnEvent(organizerId, id);
}

export async function updateEvent(
  organizerId: string,
  eventId: string,
  body: unknown,
  now = new Date(),
): Promise<PublicEvent> {
  assertId(eventId);
  const input = parseEventInput(body, now);
  await withTransaction(async (query) => {
    const existing = await lockOwned(query, organizerId, eventId);
    if (existing.status !== "published") {
      throw new AppError(
        409,
        "EVENT_NOT_EDITABLE",
        "Abgesagte Veranstaltungen können nicht mehr geändert werden.",
      );
    }
    const confirmed = await confirmedCount(query, eventId);
    if (input.capacity < confirmed) {
      throw new AppError(
        409,
        "CAPACITY_TOO_LOW",
        "Die Platzzahl darf nicht unter die bereits vorhandenen Anmeldungen sinken.",
      );
    }
    try {
      await query(
        `update events
         set title = $1,
             description = $2,
             location = $3,
             category = $4,
             starts_at = $5,
             ends_at = $6,
             capacity = $7,
             closes_at = $8,
             unlisted = $9,
             guest_question = $10,
             price_euro = $11,
             info_url = $12,
             updated_at = now()
         where id = $13`,
        [
          input.title,
          input.description,
          input.location,
          input.category,
          input.startsAt.toISOString(),
          input.endsAt.toISOString(),
          input.capacity,
          input.closesAt ? input.closesAt.toISOString() : null,
          input.unlisted,
          input.guestQuestion,
          input.priceEuro,
          input.infoUrl,
          eventId,
        ],
      );
    } catch (error) {
      throw mapDbError(error);
    }
    await promoteWaitlist(query, eventId, now);
  });
  return getOwnEvent(organizerId, eventId);
}

export async function cancelEvent(
  organizerId: string,
  eventId: string,
): Promise<PublicEvent> {
  assertId(eventId);
  await withTransaction(async (query) => {
    const existing = await lockOwned(query, organizerId, eventId);
    if (existing.status === "cancelled") {
      throw new AppError(
        409,
        "EVENT_NOT_EDITABLE",
        "Die Veranstaltung ist bereits abgesagt.",
      );
    }
    try {
      await query(
        `update events
         set status = 'cancelled', updated_at = now()
         where id = $1`,
        [eventId],
      );
    } catch (error) {
      throw mapDbError(error);
    }
  });
  return getOwnEvent(organizerId, eventId);
}

export async function listRegistrations(
  organizerId: string,
  eventId: string,
): Promise<RegistrationView[]> {
  assertId(eventId);
  const owned = await sql<{ id: string }>(
    "select id from events where id = $1 and organizer_id = $2",
    [eventId, organizerId],
  );
  if (!owned[0]) {
    throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
  }
  const rows = await sql<{
    id: string;
    guest_name: string;
    guest_email: string;
    registered_at: Date | string;
    status: "confirmed" | "cancelled";
    answer: string | null;
    organizer_note: string | null;
  }>(
    `select id, guest_name, guest_email, registered_at, status, answer, organizer_note
     from registrations
     where event_id = $1
     order by case when status = 'confirmed' then 0 else 1 end, registered_at asc`,
    [eventId],
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.guest_name,
    email: row.guest_email,
    registeredAt: asDate(row.registered_at).toISOString(),
    status: row.status,
    answer: row.answer,
    note: row.organizer_note,
  }));
}

export async function registerGuest(
  eventId: string,
  body: unknown,
  now = new Date(),
  options?: { note?: unknown },
): Promise<{ registrationId: string; seatsRemaining: number }> {
  assertId(eventId);
  const data =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const name = normalizeText(data?.name, 2, 100);
  const email = normalizeEmail(data?.email);
  if (!name) {
    throw new AppError(400, "VALIDATION", "Der Name braucht 2 bis 100 Zeichen.");
  }
  if (!email) {
    throw new AppError(400, "VALIDATION", "Gib eine gültige E-Mail-Adresse an.");
  }
  const note = options ? organizerNote(options.note) : null;

  const booked = await withTransaction(async (query) => {
    const rows = await query<{
      status: "published" | "cancelled";
      starts_at: Date | string;
      closes_at: Date | string | null;
      capacity: number | string;
      guest_question: string | null;
    }>(
      `select status, starts_at, closes_at, capacity, guest_question
       from events
       where id = $1
       for update`,
      [eventId],
    );
    const event = rows[0];
    if (!event) throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
    const answer = guestAnswer(event.guest_question, data?.answer);

    const confirmed = await confirmedCount(query, eventId);
    const existing = await query<{ id: string; status: "confirmed" | "cancelled" }>(
      "select id, status from registrations where event_id = $1 and guest_email = $2",
      [eventId, email],
    );
    const decision = decideRegistration({
      status: event.status,
      startsAt: asDate(event.starts_at),
      closesAt: event.closes_at ? asDate(event.closes_at) : null,
      now,
      capacity: Number(event.capacity),
      confirmed,
      alreadyRegistered: existing[0]?.status === "confirmed",
    });
    if (decision === "not_bookable") {
      throw new AppError(
        409,
        "EVENT_NOT_BOOKABLE",
        event.closes_at && asDate(event.closes_at).getTime() <= now.getTime()
          ? "Die Anmeldung ist geschlossen."
          : "Diese Veranstaltung kann nicht mehr gebucht werden.",
      );
    }
    if (decision === "duplicate") {
      throw new AppError(
        409,
        "ALREADY_REGISTERED",
        "Diese E-Mail-Adresse ist für die Veranstaltung bereits angemeldet.",
      );
    }
    if (decision === "full") {
      throw new AppError(
        409,
        "EVENT_FULL",
        "Für diese Veranstaltung sind keine Plätze mehr frei.",
      );
    }

    const waiting = await query<{ id: string }>(
      `select id from waitlist_entries
       where event_id = $1 and status = 'waiting'
       order by joined_at asc
       limit 1`,
      [eventId],
    );
    if (waiting[0]) {
      const ownWait = await query<{ id: string }>(
        `select id from waitlist_entries
         where event_id = $1 and guest_email = $2 and status = 'waiting'`,
        [eventId, email],
      );
      if (!ownWait[0]) {
        throw new AppError(
          409,
          "WAITLIST_FIRST",
          "Es gibt eine Warteliste. Der freie Platz geht an die nächste Person dort.",
        );
      }
    }

    const registrationId = existing[0]?.id ?? randomUUID();
    try {
      if (existing[0]) {
        await query(
          `update registrations
           set guest_name = $1,
               status = 'confirmed',
               answer = $2,
               organizer_note = coalesce($3, organizer_note),
               registered_at = now(),
               cancelled_at = null
           where id = $4`,
          [name, answer, options ? note : null, existing[0].id],
        );
      } else {
        await query(
          `insert into registrations (
             id, event_id, guest_name, guest_email, answer, organizer_note
           ) values ($1, $2, $3, $4, $5, $6)`,
          [registrationId, eventId, name, email, answer, note],
        );
      }
    } catch (error) {
      throw mapDbError(error);
    }
    await query(
      `update waitlist_entries
       set status = 'promoted'
       where event_id = $1 and guest_email = $2 and status = 'waiting'`,
      [eventId, email],
    );
    return {
      registrationId,
      seatsRemaining: Number(event.capacity) - (confirmed + 1),
    };
  });

  return booked;
}

export async function addRegistration(
  organizerId: string,
  eventId: string,
  body: unknown,
  now = new Date(),
): Promise<{ seatsRemaining: number }> {
  assertId(eventId);
  const owned = await sql<{ id: string }>(
    "select id from events where id = $1 and organizer_id = $2",
    [eventId, organizerId],
  );
  if (!owned[0]) throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
  const data =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};
  const result = await registerGuest(eventId, body, now, { note: data.note });
  return { seatsRemaining: result.seatsRemaining };
}

export async function releaseRegistration(
  organizerId: string,
  eventId: string,
  registrationId: string,
): Promise<void> {
  assertId(eventId);
  assertId(registrationId);
  await withTransaction(async (query) => {
    await lockOwned(query, organizerId, eventId);
    const rows = await query<{ id: string }>(
      `update registrations
       set status = 'cancelled', cancelled_at = now()
       where id = $1 and event_id = $2 and status = 'confirmed'
       returning id`,
      [registrationId, eventId],
    );
    if (!rows[0]) {
      throw new AppError(404, "NOT_FOUND", "Diese Anmeldung ist nicht mehr aktiv.");
    }
    await promoteWaitlist(query, eventId, new Date());
  });
}

export async function listWaitlist(
  organizerId: string,
  eventId: string,
): Promise<WaitlistView[]> {
  assertId(eventId);
  const owned = await sql<{ id: string }>(
    "select id from events where id = $1 and organizer_id = $2",
    [eventId, organizerId],
  );
  if (!owned[0]) throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
  const rows = await sql<{
    id: string;
    guest_name: string;
    guest_email: string;
    joined_at: Date | string;
    answer: string | null;
  }>(
    `select id, guest_name, guest_email, joined_at, answer
     from waitlist_entries
     where event_id = $1 and status = 'waiting'
     order by joined_at asc`,
    [eventId],
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.guest_name,
    email: row.guest_email,
    joinedAt: asDate(row.joined_at).toISOString(),
    answer: row.answer,
  }));
}

export async function joinWaitlist(
  eventId: string,
  body: unknown,
  now = new Date(),
): Promise<{ position: number }> {
  assertId(eventId);
  const data =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const name = normalizeText(data?.name, 2, 100);
  const email = normalizeEmail(data?.email);
  if (!name) throw new AppError(400, "VALIDATION", "Der Name braucht 2 bis 100 Zeichen.");
  if (!email) throw new AppError(400, "VALIDATION", "Gib eine gültige E-Mail-Adresse an.");

  return withTransaction(async (query) => {
    const rows = await query<{
      status: "published" | "cancelled";
      starts_at: Date | string;
      closes_at: Date | string | null;
      capacity: number | string;
      guest_question: string | null;
    }>(
      `select status, starts_at, closes_at, capacity, guest_question
       from events where id = $1 for update`,
      [eventId],
    );
    const event = rows[0];
    if (!event) throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
    const answer = guestAnswer(event.guest_question, data?.answer);
    const confirmed = await confirmedCount(query, eventId);
    const decision = decideRegistration({
      status: event.status,
      startsAt: asDate(event.starts_at),
      closesAt: event.closes_at ? asDate(event.closes_at) : null,
      now,
      capacity: Number(event.capacity),
      confirmed,
      alreadyRegistered: false,
    });
    if (decision === "not_bookable") {
      throw new AppError(409, "EVENT_NOT_BOOKABLE", "Diese Veranstaltung kann nicht mehr gebucht werden.");
    }
    if (decision !== "full") {
      throw new AppError(
        409,
        "SEATS_FREE",
        "Es sind noch Plätze frei. Trag dich direkt ein.",
      );
    }
    const registered = await query<{ status: string }>(
      "select status from registrations where event_id = $1 and guest_email = $2",
      [eventId, email],
    );
    if (registered[0]?.status === "confirmed") {
      throw new AppError(
        409,
        "ALREADY_REGISTERED",
        "Diese E-Mail-Adresse ist für die Veranstaltung bereits angemeldet.",
      );
    }
    const existing = await query<{ id: string; status: string }>(
      "select id, status from waitlist_entries where event_id = $1 and guest_email = $2",
      [eventId, email],
    );
    if (existing[0]?.status === "waiting") {
      throw new AppError(
        409,
        "ALREADY_WAITING",
        "Diese E-Mail-Adresse steht für die Veranstaltung schon auf der Warteliste.",
      );
    }
    try {
      if (existing[0]) {
        await query(
          `update waitlist_entries
           set guest_name = $1, answer = $2, status = 'waiting', joined_at = now()
           where id = $3`,
          [name, answer, existing[0].id],
        );
      } else {
        await query(
          `insert into waitlist_entries (id, event_id, guest_name, guest_email, answer)
           values ($1, $2, $3, $4, $5)`,
          [randomUUID(), eventId, name, email, answer],
        );
      }
    } catch (error) {
      throw mapDbError(error);
    }
    const place = await query<{ n: number | string }>(
      `select count(*)::int as n from waitlist_entries
       where event_id = $1 and status = 'waiting'`,
      [eventId],
    );
    return { position: Number(place[0]?.n ?? 1) };
  });
}

export async function leaveRegistration(
  eventId: string,
  body: unknown,
): Promise<{ promoted: boolean }> {
  assertId(eventId);
  const data =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const email = normalizeEmail(data?.email);
  if (!email) throw new AppError(400, "VALIDATION", "Gib eine gültige E-Mail-Adresse an.");

  return withTransaction(async (query) => {
    await query("select id from events where id = $1 for update", [eventId]);
    const rows = await query<{ id: string }>(
      `update registrations
       set status = 'cancelled', cancelled_at = now()
       where event_id = $1 and guest_email = $2 and status = 'confirmed'
       returning id`,
      [eventId, email],
    );
    if (!rows[0]) {
      throw new AppError(404, "NOT_FOUND", "Für diese E-Mail gibt es keine aktive Anmeldung.");
    }
    const promoted = await promoteWaitlist(query, eventId, new Date());
    return { promoted };
  });
}

export async function leaveWaitlist(eventId: string, body: unknown): Promise<void> {
  assertId(eventId);
  const data =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const email = normalizeEmail(data?.email);
  if (!email) throw new AppError(400, "VALIDATION", "Gib eine gültige E-Mail-Adresse an.");
  const rows = await sql<{ id: string }>(
    `update waitlist_entries
     set status = 'withdrawn'
     where event_id = $1 and guest_email = $2 and status = 'waiting'
     returning id`,
    [eventId, email],
  );
  if (!rows[0]) {
    throw new AppError(404, "NOT_FOUND", "Für diese E-Mail gibt es keinen Wartelistenplatz.");
  }
}

async function promoteWaitlist(query: Sql, eventId: string, now: Date): Promise<boolean> {
  const events = await query<{
    status: "published" | "cancelled";
    starts_at: Date | string;
    closes_at: Date | string | null;
    capacity: number | string;
  }>(
    `select status, starts_at, closes_at, capacity from events where id = $1`,
    [eventId],
  );
  const event = events[0];
  if (!event) return false;
  let promoted = false;
  for (;;) {
    const confirmed = await confirmedCount(query, eventId);
    if (confirmed >= Number(event.capacity)) return promoted;
    const decision = decideRegistration({
      status: event.status,
      startsAt: asDate(event.starts_at),
      closesAt: event.closes_at ? asDate(event.closes_at) : null,
      now,
      capacity: Number(event.capacity),
      confirmed,
      alreadyRegistered: false,
    });
    if (decision !== "ok") return promoted;
    const next = await query<{
      id: string;
      guest_name: string;
      guest_email: string;
      answer: string | null;
    }>(
      `select id, guest_name, guest_email, answer
       from waitlist_entries
       where event_id = $1 and status = 'waiting'
       order by joined_at asc
       limit 1
       for update`,
      [eventId],
    );
    const person = next[0];
    if (!person) return promoted;
    const existing = await query<{ id: string }>(
      "select id from registrations where event_id = $1 and guest_email = $2",
      [eventId, person.guest_email],
    );
    try {
      if (existing[0]) {
        await query(
          `update registrations
           set guest_name = $1, status = 'confirmed', answer = $2,
               registered_at = now(), cancelled_at = null
           where id = $3`,
          [person.guest_name, person.answer, existing[0].id],
        );
      } else {
        await query(
          `insert into registrations (id, event_id, guest_name, guest_email, answer)
           values ($1, $2, $3, $4, $5)`,
          [randomUUID(), eventId, person.guest_name, person.guest_email, person.answer],
        );
      }
    } catch (error) {
      throw mapDbError(error);
    }
    await query("update waitlist_entries set status = 'promoted' where id = $1", [person.id]);
    promoted = true;
  }
}

export async function setRegistrationNote(
  organizerId: string,
  eventId: string,
  registrationId: string,
  body: unknown,
): Promise<void> {
  assertId(eventId);
  assertId(registrationId);
  const data =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const note = organizerNote(data?.note);
  await withTransaction(async (query) => {
    await lockOwned(query, organizerId, eventId);
    const rows = await query<{ id: string }>(
      `update registrations
       set organizer_note = $1
       where id = $2 and event_id = $3
       returning id`,
      [note, registrationId, eventId],
    );
    if (!rows[0]) throw new AppError(404, "NOT_FOUND", "Anmeldung nicht gefunden.");
  });
}

function assertId(eventId: string): void {
  if (!isUuid(eventId)) {
    throw new AppError(400, "VALIDATION", "Die Veranstaltungs-ID ist ungültig.");
  }
}

async function lockOwned(
  query: Sql,
  organizerId: string,
  eventId: string,
): Promise<{ status: "published" | "cancelled" }> {
  const rows = await query<{
    organizer_id: string;
    status: "published" | "cancelled";
  }>(
    `select organizer_id, status
     from events
     where id = $1
     for update`,
    [eventId],
  );
  const row = rows[0];
  if (!row || row.organizer_id !== organizerId) {
    throw new AppError(404, "NOT_FOUND", "Veranstaltung nicht gefunden.");
  }
  return { status: row.status };
}

async function confirmedCount(query: Sql, eventId: string): Promise<number> {
  const rows = await query<{ n: number | string }>(
    "select count(*)::int as n from registrations where event_id = $1 and status = 'confirmed'",
    [eventId],
  );
  return Number(rows[0]?.n ?? 0);
}
