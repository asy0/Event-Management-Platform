import { describe, expect, it } from "vitest";
import { avatarOf, isAvatarId } from "../src/domain/avatars";
import { AppError, isUniqueViolation, mapDbError } from "../src/domain/errors";
import { parseEventInput, priceLabel } from "../src/domain/event";
import { mapsHref } from "../src/domain/place";
import {
  likeContains,
  normalizeEmail,
  normalizeHttpsUrl,
  normalizeMultiline,
  normalizeText,
  passwordIssue,
} from "../src/domain/text";
import { eventCalendar, registrationsCsv } from "../src/domain/export";
import { decideRegistration, guestAnswer, organizerNote, seatTone, seatsLabel } from "../src/domain/registration";
import { formatLong, formatSpan, formatWhen, utcToWall, zonedTimeToUtc } from "../src/domain/time";

const now = new Date("2026-06-01T10:00:00.000Z");

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    title: "Hoflesung",
    description: "Zwei Texte, danach Fragen aus dem Publikum.",
    location: "Stifterhof, Linz",
    category: "kultur",
    startsAt: "2026-06-20T16:00:00.000Z",
    endsAt: "2026-06-20T18:00:00.000Z",
    capacity: 30,
    ...overrides,
  };
}

describe("event input", () => {
  it("accepts a complete future event", () => {
    const event = parseEventInput(validBody(), now);
    expect(event.capacity).toBe(30);
    expect(event.category).toBe("kultur");
  });

  it("rejects a start without a timezone", () => {
    expect(() =>
      parseEventInput(validBody({ startsAt: "2026-06-20T18:00" }), now),
    ).toThrow(/Zeitzone/);
  });

  it("rejects a past start", () => {
    expect(() =>
      parseEventInput(validBody({ startsAt: "2026-05-01T16:00:00.000Z" }), now),
    ).toThrow(/Zukunft/);
  });

  it("rejects an end before the start", () => {
    expect(() =>
      parseEventInput(
        validBody({
          startsAt: "2026-06-20T18:00:00.000Z",
          endsAt: "2026-06-20T16:00:00.000Z",
        }),
        now,
      ),
    ).toThrow(/Ende/);
  });

  it("rejects a duration above 14 days", () => {
    expect(() =>
      parseEventInput(
        validBody({ endsAt: "2026-07-10T16:00:00.000Z" }),
        now,
      ),
    ).toThrow(/14 Tage/);
  });

  it("rejects fractional and out-of-range capacity", () => {
    expect(() => parseEventInput(validBody({ capacity: 1.5 }), now)).toThrow(/ganze Zahl/);
    expect(() => parseEventInput(validBody({ capacity: 0 }), now)).toThrow(/1 und 10000/);
    expect(() => parseEventInput(validBody({ capacity: 10001 }), now)).toThrow(/1 und 10000/);
  });

  it("rejects an unknown category", () => {
    expect(() => parseEventInput(validBody({ category: "konzert" }), now)).toThrow(
      /Kategorie/,
    );
  });

  it("keeps free entry at zero and stores a homepage", () => {
    const free = parseEventInput(validBody(), now);
    expect(free.priceEuro).toBe(0);
    expect(free.infoUrl).toBeNull();
    const paid = parseEventInput(
      validBody({ priceEuro: 48, infoUrl: "https://www.shinkoko.at/" }),
      now,
    );
    expect(paid.priceEuro).toBe(48);
    expect(paid.infoUrl).toBe("https://www.shinkoko.at/");
    expect(priceLabel(0)).toBe("Eintritt frei");
    expect(priceLabel(48)).toBe("48 €");
  });

  it("rejects a homepage without https", () => {
    expect(() =>
      parseEventInput(validBody({ infoUrl: "http://www.shinkoko.at/" }), now),
    ).toThrow(/https/);
  });
});

describe("registration decision", () => {
  const base = {
    status: "published" as const,
    startsAt: new Date("2026-06-20T16:00:00.000Z"),
    now,
    capacity: 2,
    confirmed: 0,
    alreadyRegistered: false,
  };

  it("allows the last free seat", () => {
    expect(decideRegistration({ ...base, confirmed: 1 })).toBe("ok");
  });

  it("blocks a full event before a duplicate check would hide it", () => {
    expect(decideRegistration({ ...base, confirmed: 2 })).toBe("full");
  });

  it("reports an existing registration even when the event is also full", () => {
    expect(
      decideRegistration({ ...base, confirmed: 2, alreadyRegistered: true }),
    ).toBe("duplicate");
  });

  it("blocks cancelled and started events", () => {
    expect(decideRegistration({ ...base, status: "cancelled" })).toBe("not_bookable");
    expect(
      decideRegistration({ ...base, startsAt: new Date("2026-06-01T10:00:00.000Z") }),
    ).toBe("not_bookable");
  });

  it("blocks a registration after the deadline", () => {
    expect(
      decideRegistration({ ...base, closesAt: new Date("2026-06-01T09:00:00.000Z") }),
    ).toBe("not_bookable");
    expect(
      decideRegistration({ ...base, closesAt: new Date("2026-06-10T09:00:00.000Z") }),
    ).toBe("ok");
  });
});

describe("passwords, emails and search patterns", () => {
  it("requires length, a letter and a digit", () => {
    expect(passwordIssue("short1")).toMatch(/10/);
    expect(passwordIssue("nur-buchstaben")).toMatch(/Ziffer/);
    expect(passwordIssue("1234567890")).toMatch(/Buchstaben/);
    expect(passwordIssue("Winterlauf2026")).toBeNull();
  });

  it("normalizes email case", () => {
    expect(normalizeEmail("  Anna@Example.com ")).toBe("anna@example.com");
    expect(normalizeEmail("keine-adresse")).toBeNull();
  });

  it("escapes like wildcards instead of turning them into match-all", () => {
    expect(likeContains("100%")).toBe("%100\\%%");
    expect(likeContains("a_b")).toBe("%a\\_b%");
    expect(likeContains("keramik")).toBe("%keramik%");
  });
});

describe("Vienna wall time", () => {
  it("converts winter and summer local times to UTC", () => {
    expect(zonedTimeToUtc(2026, 1, 15, 18, 0, "Europe/Vienna").toISOString()).toBe(
      "2026-01-15T17:00:00.000Z",
    );
    expect(zonedTimeToUtc(2026, 7, 15, 18, 0, "Europe/Vienna").toISOString()).toBe(
      "2026-07-15T16:00:00.000Z",
    );
  });

  it("renders those instants back as Vienna wall time", () => {
    expect(utcToWall("2026-01-15T17:00:00.000Z")).toBe("2026-01-15T18:00");
    expect(utcToWall("2026-07-15T16:00:00.000Z")).toBe("2026-07-15T18:00");
  });

  it("says a same-day span once and keeps the day when it runs overnight", () => {
    expect(formatSpan("2027-01-15T15:30:00.000Z", "2027-01-15T16:30:00.000Z")).toBe(
      "Freitag, 15. Jänner 2027, 16:30–17:30",
    );
    expect(formatSpan("2027-01-15T21:00:00.000Z", "2027-01-15T23:00:00.000Z")).toContain("bis");
  });
});

describe("exports", () => {
  it("quotes commas and quotes so a spreadsheet keeps one column", () => {
    const csv = registrationsCsv([
      {
        name: 'Anna "Nord"',
        email: "anna@example.com",
        registeredAt: "2026-06-02T10:00:00.000Z",
        status: "confirmed",
        answer: "Cello",
      },
    ]);
    expect(csv.startsWith("\uFEFFname,email,registered_at,status,answer\r\n")).toBe(true);
    expect(csv).toContain(
      '"Anna ""Nord""",anna@example.com,2026-06-02T10:00:00.000Z,confirmed,Cello',
    );
  });

  it("escapes commas and line breaks in the calendar text", () => {
    const ics = eventCalendar(
      {
        id: "11111111-1111-4111-8111-111111111111",
        title: "Keramik, Abend",
        description: "Zeile\nzwei",
        location: "Atelier; Nord",
        startsAt: "2026-06-20T16:00:00.000Z",
        endsAt: "2026-06-20T18:00:00.000Z",
      },
      new Date("2026-06-01T10:00:00.000Z"),
    );
    expect(ics).toContain("SUMMARY:Keramik\\, Abend");
    expect(ics).toContain("LOCATION:Atelier\\; Nord");
    expect(ics).toContain("DESCRIPTION:Zeile\\nzwei");
    expect(ics).toContain("DTSTART:20260620T160000Z");
    expect(ics).toContain("DTEND:20260620T180000Z");
  });
});

describe("seat wording", () => {
  it("distinguishes the last seat from a full event", () => {
    expect(seatsLabel(0, 12)).toBe("Ausgebucht");
    expect(seatsLabel(1, 12)).toBe("1 von 12 Plätzen frei");
    expect(seatsLabel(4, 12)).toBe("4 von 12 Plätzen frei");
  });

  it("paints an open bar green, a tight one yellow and a full one red", () => {
    expect(seatTone(19, 140)).toBe("tight");
    expect(seatTone(80, 140)).toBe("open");
    expect(seatTone(0, 140)).toBe("full");
  });
});

describe("text and links", () => {
  it("trims text, rejects control characters and keeps line breaks in notes", () => {
    expect(normalizeText("  Lea   Kurz ", 2, 100)).toBe("Lea Kurz");
    expect(normalizeText("x", 2, 100)).toBeNull();
    expect(normalizeText("Lea\u0007", 2, 100)).toBeNull();
    expect(normalizeMultiline(" Zeile\nzwei ", 1, 600)).toBe("Zeile\nzwei");
    expect(normalizeMultiline(12, 1, 600)).toBeNull();
    expect(normalizeEmail(" Lea@Example.COM ")).toBe("lea@example.com");
    expect(normalizeEmail("keine-adresse")).toBeNull();
  });

  it("accepts only https addresses and names the field in the error", () => {
    expect(normalizeHttpsUrl("")).toBeNull();
    expect(normalizeHttpsUrl("https://mira.example")).toBe("https://mira.example");
    expect(() => normalizeHttpsUrl("http://mira.example", "Die Homepage")).toThrow(/https/);
    expect(() => normalizeHttpsUrl(12, "Die Homepage")).toThrow(/https-Adresse/);
    expect(() => normalizeHttpsUrl("https://[ungültig", "Die Homepage")).toThrow(/gültige Adresse/);
  });

  it("maps database errors to the same codes the API returns", () => {
    expect(isUniqueViolation({ code: "23505" })).toBe(true);
    expect(isUniqueViolation(null)).toBe(false);
    expect(mapDbError(new AppError(409, "EVENT_FULL", "voll")).code).toBe("EVENT_FULL");
    expect(mapDbError(new Error("EVENT_FULL")).code).toBe("EVENT_FULL");
    expect(mapDbError(new Error("EVENT_NOT_BOOKABLE")).code).toBe("EVENT_NOT_BOOKABLE");
    expect(mapDbError(new Error("CAPACITY_TOO_LOW")).code).toBe("CAPACITY_TOO_LOW");
    expect(mapDbError(new Error("EVENT_NOT_EDITABLE")).code).toBe("EVENT_NOT_EDITABLE");
    expect(mapDbError(Object.assign(new Error("registrations_email"), { code: "23505" })).code).toBe(
      "ALREADY_REGISTERED",
    );
    expect(mapDbError(Object.assign(new Error("waitlist_email"), { code: "23505" })).code).toBe(
      "ALREADY_WAITING",
    );
    expect(mapDbError(Object.assign(new Error("organizers_email"), { code: "23505" })).code).toBe(
      "EMAIL_TAKEN",
    );
    expect(mapDbError(Object.assign(new Error("other"), { code: "23505" })).code).toBe("CONFLICT");
    expect(mapDbError(new Error("kaputt")).code).toBe("INTERNAL");
  });

  it("builds a maps link, a price label and the long Vienna time", () => {
    expect(priceLabel(0)).toBe("Eintritt frei");
    expect(priceLabel(12)).toBe("12 €");
    expect(mapsHref("Atelier Nord, Wien")).toContain("Atelier%20Nord");
    expect(formatWhen("2026-06-20T16:00:00.000Z", "2026-06-20T18:00:00.000Z").time).toContain("–");
    expect(formatLong("2026-06-20T16:00:00.000Z")).toContain("2026");
    expect(guestAnswer(null, "egal")).toBeNull();
    expect(() => guestAnswer("Mitbringen?", "")).toThrow(/Antwort/);
    expect(organizerNote("")).toBeNull();
    expect(() => organizerNote("x".repeat(201))).toThrow(/Notiz/);
  });
});

describe("avatars", () => {
  it("accepts known ids and falls back to splash", () => {
    expect(isAvatarId("flame")).toBe(true);
    expect(isAvatarId("alien")).toBe(false);
    expect(avatarOf("music").label).toBe("Note");
    expect(avatarOf(null).id).toBe("splash");
  });
});
