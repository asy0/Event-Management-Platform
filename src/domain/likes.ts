import { isCategory, type Category } from "@/domain/categories";
import { isUuid } from "@/domain/text";

export const LIKES_LIMIT = 40;

export type SavedEvent = {
  id: string;
  title: string;
  location: string;
  category: Category;
  startsAt: string;
  endsAt: string;
  organizerName: string;
};

export function parseLikes(raw: string | null): SavedEvent[] {
  if (!raw) return [];
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];

  const seen = new Set<string>();
  const saved: SavedEvent[] = [];
  for (const item of value) {
    const event = asSaved(item);
    if (!event || seen.has(event.id)) continue;
    seen.add(event.id);
    saved.push(event);
    if (saved.length >= LIKES_LIMIT) break;
  }
  return saved;
}

export function groupSaved<T extends { id: string }>(
  saved: readonly T[],
  live: ReadonlyMap<string, { bookable: boolean }> | null,
): { open: T[]; full: T[]; gone: T[] } {
  if (!live) return { open: [...saved], full: [], gone: [] };
  const open: T[] = [];
  const full: T[] = [];
  const gone: T[] = [];
  for (const item of saved) {
    const event = live.get(item.id);
    if (!event) gone.push(item);
    else if (event.bookable) open.push(item);
    else full.push(item);
  }
  return { open, full, gone };
}

export function toggleLike(list: readonly SavedEvent[], event: SavedEvent): SavedEvent[] {
  if (list.some((item) => item.id === event.id)) {
    return list.filter((item) => item.id !== event.id);
  }
  return [event, ...list].slice(0, LIKES_LIMIT);
}

/** Monatsschlüssel in Europe/Vienna, z. B. `2026-01`. */
export function savedMonthKey(startsAt: string, timeZone = "Europe/Vienna"): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date(startsAt));
  const year = parts.find((part) => part.type === "year")?.value ?? "0000";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  return `${year}-${month}`;
}

export function savedMonthLabel(monthKey: string, timeZone = "Europe/Vienna"): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(Date.UTC(year, month - 1, 15, 12));
  return new Intl.DateTimeFormat("de-AT", {
    timeZone,
    month: "long",
    year: "numeric",
  }).format(date);
}

export function listSavedMonths(saved: readonly SavedEvent[]): string[] {
  const keys = new Set<string>();
  for (const item of saved) keys.add(savedMonthKey(item.startsAt));
  return [...keys].sort();
}

/** Tageschlüssel in Europe/Vienna, z. B. `2026-01-10`. */
export function savedDayKey(startsAt: string, timeZone = "Europe/Vienna"): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(startsAt));
  const year = parts.find((part) => part.type === "year")?.value ?? "0000";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function savedDayLabel(dayKey: string, timeZone = "Europe/Vienna"): string {
  const [year, month, day] = dayKey.split("-").map(Number);
  if (!year || !month || !day) return dayKey;
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("de-AT", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function listSavedDays(saved: readonly SavedEvent[], monthKey = "all"): string[] {
  const keys = new Set<string>();
  for (const item of saved) {
    if (monthKey !== "all" && savedMonthKey(item.startsAt) !== monthKey) continue;
    keys.add(savedDayKey(item.startsAt));
  }
  return [...keys].sort();
}

function asSaved(value: unknown): SavedEvent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (typeof data.id !== "string" || !isUuid(data.id)) return null;
  if (!text(data.title, 1, 200)) return null;
  if (!text(data.location, 1, 255)) return null;
  if (typeof data.category !== "string" || !isCategory(data.category)) return null;
  if (!instant(data.startsAt) || !instant(data.endsAt)) return null;
  if (!text(data.organizerName, 1, 200)) return null;
  return {
    id: data.id,
    title: data.title,
    location: data.location,
    category: data.category,
    startsAt: data.startsAt,
    endsAt: data.endsAt,
    organizerName: data.organizerName,
  };
}

function text(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.length >= min && value.length <= max;
}

function instant(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}
