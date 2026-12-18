export type CsvRow = {
  name: string;
  email: string;
  registeredAt: string;
  status: string;
  answer: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string;
};

function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export function registrationsCsv(rows: CsvRow[]): string {
  const lines = ["name,email,registered_at,status,answer"];
  for (const row of rows) {
    lines.push(
      [csvCell(row.name), csvCell(row.email), csvCell(row.registeredAt), csvCell(row.status), csvCell(row.answer)].join(","),
    );
  }
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

function icsStamp(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsText(value: string): string {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("\r\n", "\n")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
}

function fold(line: string): string {
  if (line.length <= 73) return line;
  const parts = [line.slice(0, 73)];
  let rest = line.slice(73);
  while (rest.length > 0) {
    parts.push(` ${rest.slice(0, 72)}`);
    rest = rest.slice(72);
  }
  return parts.join("\r\n");
}

export function eventCalendar(event: CalendarEvent, now = new Date()): string {
  return eventsCalendar([event], now);
}

export function eventsCalendar(events: readonly CalendarEvent[], now = new Date()): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CatchUp//Merkliste//DE",
    "CALSCALE:GREGORIAN",
  ];
  for (const event of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}@catchup`,
      `DTSTAMP:${icsStamp(now)}`,
      `DTSTART:${icsStamp(event.startsAt)}`,
      `DTEND:${icsStamp(event.endsAt)}`,
      fold(`SUMMARY:${icsText(event.title)}`),
      fold(`LOCATION:${icsText(event.location)}`),
      fold(`DESCRIPTION:${icsText(event.description)}`),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
