const MAX_DURATION_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_AHEAD_MS = 730 * 24 * 60 * 60 * 1000;

export function offsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  const hour = Number(value.hour === "24" ? "0" : value.hour);
  const asUtc = Date.UTC(
    Number(value.year),
    Number(value.month) - 1,
    Number(value.day),
    hour,
    Number(value.minute),
    Number(value.second),
  );
  return Math.round((asUtc - date.getTime()) / 60_000);
}

export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const first = offsetMinutes(guess, timeZone);
  let result = new Date(guess.getTime() - first * 60_000);
  const second = offsetMinutes(result, timeZone);
  if (second !== first) {
    result = new Date(guess.getTime() - second * 60_000);
  }
  return result;
}

export function wallTimeToUtc(wall: string, timeZone = "Europe/Vienna"): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(wall);
  if (!match) return null;
  const [, year, month, day, hour, minute] = match.map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    return null;
  }
  const date = zonedTimeToUtc(year, month, day, hour, minute, timeZone);
  const back = utcToWall(date.toISOString(), timeZone);
  if (back !== wall) return null;
  return date;
}

export function utcToWall(iso: string, timeZone = "Europe/Vienna"): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

export function parseInstant(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(text)) return null;
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function eventTimeIssue(startsAt: Date, endsAt: Date, now: Date): string | null {
  if (startsAt.getTime() <= now.getTime()) {
    return "Der Beginn muss in der Zukunft liegen.";
  }
  if (endsAt.getTime() <= startsAt.getTime()) {
    return "Das Ende muss nach dem Beginn liegen.";
  }
  if (endsAt.getTime() - startsAt.getTime() > MAX_DURATION_MS) {
    return "Eine Veranstaltung darf höchstens 14 Tage dauern.";
  }
  if (startsAt.getTime() - now.getTime() > MAX_AHEAD_MS) {
    return "Der Beginn darf höchstens zwei Jahre in der Zukunft liegen.";
  }
  return null;
}

export function formatWhen(startsAt: string, endsAt: string): { day: string; time: string } {
  const zone = "Europe/Vienna";
  const day = new Intl.DateTimeFormat("de-AT", {
    timeZone: zone,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(startsAt));
  const clock = new Intl.DateTimeFormat("de-AT", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  });
  return {
    day,
    time: `${clock.format(new Date(startsAt))}–${clock.format(new Date(endsAt))}`,
  };
}

export function formatLong(iso: string): string {
  return new Intl.DateTimeFormat("de-AT", {
    timeZone: "Europe/Vienna",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function viennaClock(iso: string): { dayKey: string; date: string; clock: string } {
  const parts = new Intl.DateTimeFormat("de-AT", {
    timeZone: "Europe/Vienna",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    dayKey: `${get("year")}-${get("month")}-${get("day")}`,
    date: `${get("weekday")}, ${get("day")}. ${get("month")} ${get("year")}`,
    clock: `${get("hour")}:${get("minute")}`,
  };
}

export function formatSpan(startsAt: string, endsAt: string): string {
  const start = viennaClock(startsAt);
  const end = viennaClock(endsAt);
  if (start.dayKey === end.dayKey) {
    return `${start.date}, ${start.clock}–${end.clock}`;
  }
  return `${formatLong(startsAt)} bis ${formatLong(endsAt)}`;
}
