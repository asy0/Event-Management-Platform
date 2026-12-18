import { AppError } from "@/domain/errors";
import { isCategory, type Category } from "@/domain/categories";
import { normalizeMultiline, normalizeText } from "@/domain/text";
import { eventTimeIssue, parseInstant } from "@/domain/time";

export type EventInput = {
  title: string;
  description: string;
  location: string;
  category: Category;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
  closesAt: Date | null;
  unlisted: boolean;
  guestQuestion: string | null;
  priceEuro: number;
  infoUrl: string | null;
};

export type PublicEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  category: Category;
  startsAt: string;
  endsAt: string;
  capacity: number;
  confirmedCount: number;
  seatsRemaining: number;
  status: "published" | "cancelled";
  organizerId: string;
  organizerName: string;
  bookable: boolean;
  closesAt: string | null;
  unlisted: boolean;
  guestQuestion: string | null;
  registrationClosed: boolean;
  priceEuro: number;
  infoUrl: string | null;
};

export type EventRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  category: Category;
  starts_at: Date | string;
  ends_at: Date | string;
  capacity: number | string;
  status: "published" | "cancelled";
  organizer_id: string;
  organizer_name: string;
  confirmed_count: number | string;
  closes_at: Date | string | null;
  unlisted: boolean;
  guest_question: string | null;
  price_euro: number | string;
  info_url: string | null;
};

function record(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function parseEventInput(body: unknown, now: Date): EventInput {
  const data = record(body);
  if (!data) {
    throw new AppError(400, "VALIDATION", "Die Veranstaltungsdaten fehlen.");
  }

  const title = normalizeText(data.title, 1, 200);
  const description = normalizeMultiline(data.description, 1, 4000);
  const location = normalizeText(data.location, 1, 255);
  const category = typeof data.category === "string" ? data.category : "";
  const startsAt = parseInstant(data.startsAt);
  const endsAt = parseInstant(data.endsAt);
  const capacity = data.capacity;

  if (!title) {
    throw new AppError(400, "VALIDATION", "Der Titel braucht 1 bis 200 Zeichen.");
  }
  if (!description) {
    throw new AppError(
      400,
      "VALIDATION",
      "Die Beschreibung braucht 1 bis 4000 Zeichen.",
    );
  }
  if (!location) {
    throw new AppError(400, "VALIDATION", "Der Ort braucht 1 bis 255 Zeichen.");
  }
  if (!isCategory(category)) {
    throw new AppError(400, "VALIDATION", "Diese Kategorie gibt es nicht.");
  }
  if (!startsAt || !endsAt) {
    throw new AppError(
      400,
      "VALIDATION",
      "Beginn und Ende brauchen einen Zeitpunkt mit Zeitzone.",
    );
  }
  if (typeof capacity !== "number" || !Number.isInteger(capacity)) {
    throw new AppError(400, "VALIDATION", "Die Platzzahl muss eine ganze Zahl sein.");
  }
  if (capacity < 1 || capacity > 10000) {
    throw new AppError(400, "VALIDATION", "Die Platzzahl muss zwischen 1 und 10000 liegen.");
  }

  const timeIssue = eventTimeIssue(startsAt, endsAt, now);
  if (timeIssue) throw new AppError(400, "VALIDATION", timeIssue);

  const closesAt = parseClosesAt(data.closesAt, startsAt, now);
  const guestQuestion = parseQuestion(data.guestQuestion);
  const unlisted = data.unlisted === true;
  const priceEuro = parsePriceEuro(data.priceEuro);
  const infoUrl = parseInfoUrl(data.infoUrl);

  return {
    title,
    description,
    location,
    category,
    startsAt,
    endsAt,
    capacity,
    closesAt,
    unlisted,
    guestQuestion,
    priceEuro,
    infoUrl,
  };
}

export function priceLabel(priceEuro: number): string {
  if (priceEuro <= 0) return "Eintritt frei";
  return `${priceEuro} €`;
}

function parseClosesAt(value: unknown, startsAt: Date, now: Date): Date | null {
  if (value === undefined || value === null || value === "") return null;
  const closesAt = parseInstant(value);
  if (!closesAt) {
    throw new AppError(
      400,
      "VALIDATION",
      "Der Anmeldeschluss braucht einen Zeitpunkt mit Zeitzone.",
    );
  }
  if (closesAt.getTime() <= now.getTime()) {
    throw new AppError(400, "VALIDATION", "Der Anmeldeschluss muss in der Zukunft liegen.");
  }
  if (closesAt.getTime() > startsAt.getTime()) {
    throw new AppError(
      400,
      "VALIDATION",
      "Der Anmeldeschluss darf nicht nach dem Beginn liegen.",
    );
  }
  return closesAt;
}

function parseQuestion(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  const question = normalizeText(value, 1, 160);
  if (!question) {
    throw new AppError(400, "VALIDATION", "Die Frage braucht 1 bis 160 Zeichen.");
  }
  return question;
}

function parsePriceEuro(value: unknown): number {
  if (value === undefined || value === null || value === "") return 0;
  const price =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  if (!Number.isInteger(price)) {
    throw new AppError(400, "VALIDATION", "Der Preis braucht ganze Euro.");
  }
  if (price < 0 || price > 100000) {
    throw new AppError(400, "VALIDATION", "Der Preis muss zwischen 0 und 100000 Euro liegen.");
  }
  return price;
}

function parseInfoUrl(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new AppError(400, "VALIDATION", "Die Homepage braucht eine Adresse.");
  }
  const url = value.trim();
  if (url.length < 12 || url.length > 500 || !/^https:\/\//i.test(url)) {
    throw new AppError(
      400,
      "VALIDATION",
      "Die Homepage braucht eine https-Adresse mit 12 bis 500 Zeichen.",
    );
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
      throw new AppError(400, "VALIDATION", "Die Homepage braucht https.");
    }
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(400, "VALIDATION", "Die Homepage ist keine gültige Adresse.");
  }
  return url;
}

export function asDate(value: Date | string): Date {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(500, "INTERNAL", "Ein Zeitpunkt konnte nicht gelesen werden.");
  }
  return date;
}

export function toPublicEvent(row: EventRow, now = new Date()): PublicEvent {
  const startsAt = asDate(row.starts_at);
  const endsAt = asDate(row.ends_at);
  const closesAt = row.closes_at ? asDate(row.closes_at) : null;
  const capacity = Number(row.capacity);
  const confirmedCount = Number(row.confirmed_count);
  const seatsRemaining = Math.max(0, capacity - confirmedCount);
  const upcoming = row.status === "published" && startsAt.getTime() > now.getTime();
  const registrationClosed = Boolean(closesAt && closesAt.getTime() <= now.getTime());
  const bookable = upcoming && !registrationClosed && confirmedCount < capacity;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    category: row.category,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    capacity,
    confirmedCount,
    seatsRemaining,
    status: row.status,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    bookable,
    closesAt: closesAt ? closesAt.toISOString() : null,
    unlisted: Boolean(row.unlisted),
    guestQuestion: row.guest_question,
    registrationClosed: upcoming && registrationClosed,
    priceEuro: Number(row.price_euro ?? 0),
    infoUrl: row.info_url ?? null,
  };
}
