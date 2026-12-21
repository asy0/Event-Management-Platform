import { describe, expect, it } from "vitest";
import { POST as registerAccount } from "../src/app/api/v1/auth/register/route";
import { POST as login } from "../src/app/api/v1/auth/login/route";
import { POST as createEvent, GET as listEvents } from "../src/app/api/v1/events/route";
import { PATCH as updateEvent } from "../src/app/api/v1/events/[id]/route";
import { POST as cancelEvent } from "../src/app/api/v1/events/[id]/cancel/route";
import { POST as addGuest } from "../src/app/api/v1/events/[id]/registrations/add/route";
import { POST as releaseSeat } from "../src/app/api/v1/events/[id]/registrations/[registrationId]/cancel/route";
import { GET as getEvent } from "../src/app/api/v1/events/[id]/route";
import {
  GET as listRegistrations,
  POST as registerGuest,
} from "../src/app/api/v1/events/[id]/registrations/route";
import { GET as exportRegistrations } from "../src/app/api/v1/events/[id]/registrations/export/route";
import { GET as calendar } from "../src/app/api/v1/events/[id]/calendar/route";
import { GET as listWaitlist, POST as joinWaitlist } from "../src/app/api/v1/events/[id]/waitlist/route";
import { POST as leaveWaitlist } from "../src/app/api/v1/events/[id]/waitlist/leave/route";
import { POST as leaveSeat } from "../src/app/api/v1/events/[id]/registrations/leave/route";
import { sql } from "../src/lib/db";
import {
  CSRF_TOKEN,
  cookieFrom,
  eventBody,
  getRequest,
  jsonRequest,
  readBody,
  withCsrfCookie,
} from "./helpers";

async function organizer(email: string) {
  const response = await registerAccount(
    jsonRequest("http://catchup.test/api/v1/auth/register", {
      name: "Jonas Leitner",
      email,
      password: "Laufgruppe2026",
    }),
  );
  expect(response.status).toBe(201);
  return cookieFrom(response);
}

async function publish(cookie: string, body: Record<string, unknown> = {}) {
  const response = await createEvent(
    jsonRequest("http://catchup.test/api/v1/events", eventBody(body), cookie),
  );
  expect(response.status).toBe(201);
  return (await readBody(response)).event as {
    id: string;
    capacity: number;
  };
}

describe("integration: auth, ownership, capacity and catalog rules", () => {
  it("uses the same login error for an unknown address and a wrong password", async () => {
    await organizer("jonas.rules@laufgruppe.example");
    const unknown = await login(
      jsonRequest("http://catchup.test/api/v1/auth/login", {
        email: "niemand@example.com",
        password: "Laufgruppe2026",
      }),
    );
    const wrong = await login(
      jsonRequest("http://catchup.test/api/v1/auth/login", {
        email: "jonas.rules@laufgruppe.example",
        password: "falsch-12345",
      }),
    );
    const unknownBody = await readBody(unknown);
    const wrongBody = await readBody(wrong);
    expect(unknown.status).toBe(401);
    expect(wrong.status).toBe(401);
    expect(unknownBody.error).toEqual(wrongBody.error);
  });

  it("refuses a cross-site write and still accepts a request without Sec-Fetch-Site", async () => {
    const cookie = await organizer("csrf@laufgruppe.example");
    const blocked = await createEvent(
      jsonRequest("http://catchup.test/api/v1/events", eventBody(), cookie, {
        "sec-fetch-site": "cross-site",
      }),
    );
    expect(blocked.status).toBe(403);
    expect((await readBody(blocked)).error?.code).toBe("CROSS_SITE");

    const missingHeader = await createEvent(
      new Request("http://catchup.test/api/v1/events", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: withCsrfCookie(cookie),
          "x-catchup-csrf": CSRF_TOKEN,
        },
        body: JSON.stringify(eventBody()),
      }),
    );
    expect(missingHeader.status).toBe(403);
    expect((await readBody(missingHeader)).error?.code).toBe("CROSS_SITE");

    const missingToken = await createEvent(
      new Request("http://catchup.test/api/v1/events", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: withCsrfCookie(cookie),
          "x-catchup-request": "1",
        },
        body: JSON.stringify(eventBody()),
      }),
    );
    expect(missingToken.status).toBe(403);
    expect((await readBody(missingToken)).error?.code).toBe("CROSS_SITE");

    const wrongToken = await createEvent(
      jsonRequest("http://catchup.test/api/v1/events", eventBody(), cookie, {
        "x-catchup-csrf": "anderes-token-mit-32-zeichen-xx",
      }),
    );
    expect(wrongToken.status).toBe(403);
    expect((await readBody(wrongToken)).error?.code).toBe("CROSS_SITE");

    const allowed = await createEvent(
      jsonRequest("http://catchup.test/api/v1/events", eventBody(), cookie),
    );
    expect(allowed.status).toBe(201);
  });

  it("rejects anonymous event creation, short passwords and invalid JSON", async () => {
    const anonymous = await createEvent(
      jsonRequest("http://catchup.test/api/v1/events", eventBody()),
    );
    expect(anonymous.status).toBe(401);

    const weak = await registerAccount(
      jsonRequest("http://catchup.test/api/v1/auth/register", {
        name: "Kurz",
        email: "kurz@example.com",
        password: "kurz1",
      }),
    );
    expect(weak.status).toBe(400);

    const broken = await registerAccount(
      new Request("http://catchup.test/api/v1/auth/register", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-catchup-request": "1",
          "x-catchup-csrf": CSRF_TOKEN,
          cookie: withCsrfCookie(),
        },
        body: "{",
      }),
    );
    expect(broken.status).toBe(400);
    expect((await readBody(broken)).error?.code).toBe("VALIDATION");
  });

  it("fills the last seat, then rejects the next guest without adding a row", async () => {
    const cookie = await organizer("voll@laufgruppe.example");
    const event = await publish(cookie, { capacity: 1, title: "Einzelplatz" });
    const ok = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Lea Kurz",
        email: "lea.rules@example.com",
      }),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(ok.status).toBe(201);
    expect((await readBody(ok)).seatsRemaining).toBe(0);

    const full = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Noah Kurz",
        email: "noah.rules@example.com",
      }),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(full.status).toBe(409);
    expect((await readBody(full)).error?.code).toBe("EVENT_FULL");

    const count = await sql<{ n: number }>(
      "select count(*)::int as n from registrations where event_id = $1",
      [event.id],
    );
    expect(Number(count[0]?.n)).toBe(1);

    const detail = await getEvent(
      getRequest(`http://catchup.test/api/v1/events/${event.id}`),
      { params: Promise.resolve({ id: event.id }) },
    );
    const shown = (await readBody(detail)).event as { bookable: boolean; seatsRemaining: number };
    expect(shown.bookable).toBe(false);
    expect(shown.seatsRemaining).toBe(0);
  });

  it("hides another organizer's list and refuses their edit", async () => {
    const owner = await organizer("owner@laufgruppe.example");
    const other = await organizer("other@laufgruppe.example");
    const event = await publish(owner, { title: "Geschlossen" });

    const list = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, other),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(list.status).toBe(404);

    const edit = await updateEvent(
      jsonRequest(
        `http://catchup.test/api/v1/events/${event.id}`,
        eventBody({ title: "Übernommen", capacity: 9 }),
        other,
      ),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(edit.status).toBe(404);

    const mine = await getEvent(
      getRequest(`http://catchup.test/api/v1/events/${event.id}`),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(((await readBody(mine)).event as { title: string }).title).toBe("Geschlossen");
  });

  it("cannot shrink capacity below existing registrations", async () => {
    const cookie = await organizer("shrink@laufgruppe.example");
    const event = await publish(cookie, { capacity: 2, title: "Zu klein" });
    for (const email of ["lea.shrink@example.com", "noah.shrink@example.com"]) {
      const response = await registerGuest(
        jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
          name: "Gast",
          email,
        }),
        { params: Promise.resolve({ id: event.id }) },
      );
      expect(response.status).toBe(201);
    }

    const below = await updateEvent(
      jsonRequest(
        `http://catchup.test/api/v1/events/${event.id}`,
        eventBody({ title: "Zu klein", capacity: 1 }),
        cookie,
      ),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(below.status).toBe(409);
    expect((await readBody(below)).error?.code).toBe("CAPACITY_TOO_LOW");
  });

  it("stops bookings after a cancellation and drops the event from the catalog", async () => {
    const cookie = await organizer("cancel@laufgruppe.example");
    const event = await publish(cookie, { title: "Wird abgesagt", location: "Graz" });
    const cancelled = await cancelEvent(
      new Request(`http://catchup.test/api/v1/events/${event.id}/cancel`, {
        method: "POST",
        headers: {
          cookie: withCsrfCookie(cookie),
          "x-catchup-request": "1",
          "x-catchup-csrf": CSRF_TOKEN,
        },
      }),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(cancelled.status).toBe(200);

    const guest = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Lea Kurz",
        email: "lea.cancel@example.com",
      }),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect((await readBody(guest)).error?.code).toBe("EVENT_NOT_BOOKABLE");

    const detail = await getEvent(
      getRequest(`http://catchup.test/api/v1/events/${event.id}`),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(detail.status).toBe(404);

    const catalog = await listEvents(getRequest("http://catchup.test/api/v1/events?q=abgesagt"));
    expect((await readBody(catalog)).events).toEqual([]);
  });

  it("treats percent and underscore as literal search text", async () => {
    const cookie = await organizer("search@laufgruppe.example");
    await publish(cookie, { title: "100% Laut", location: "Wien" });
    await publish(cookie, { title: "Leise Runde", location: "Graz" });

    const literal = await listEvents(getRequest("http://catchup.test/api/v1/events?q=%25"));
    const found = (await readBody(literal)).events as Array<{ title: string }>;
    expect(found.map((event) => event.title)).toEqual(["100% Laut"]);

    const wildcard = await listEvents(getRequest("http://catchup.test/api/v1/events?q=___"));
    expect((await readBody(wildcard)).events).toEqual([]);

    const city = await listEvents(
      getRequest("http://catchup.test/api/v1/events?q=Graz&category=workshop"),
    );
    expect(((await readBody(city)).events as Array<{ title: string }>).map((e) => e.title)).toEqual([
      "Leise Runde",
    ]);
  });

  it("downloads the participant list as csv and the public event as a calendar file", async () => {
    const cookie = await organizer("export@laufgruppe.example");
    const other = await organizer("fremd.export@laufgruppe.example");
    const event = await publish(cookie, { title: "Keramik, Abend" });
    const context = { params: Promise.resolve({ id: event.id }) };
    const registered = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Anna Müller",
        email: "anna.export@example.com",
      }),
      context,
    );
    expect(registered.status).toBe(201);

    const csvUrl = `http://catchup.test/api/v1/events/${event.id}/registrations/export`;
    const csv = await exportRegistrations(getRequest(csvUrl, cookie), context);
    expect(csv.status).toBe(200);
    expect(csv.headers.get("content-type")).toContain("text/csv");
    const bytes = new Uint8Array(await csv.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const sheet = new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes);
    expect(sheet.startsWith("\uFEFFname,email,registered_at")).toBe(true);
    expect(sheet).toContain("anna.export@example.com");
    expect(sheet).toContain("Anna Müller");

    const anonymous = await exportRegistrations(getRequest(csvUrl), context);
    expect(anonymous.status).toBe(401);

    const foreign = await exportRegistrations(getRequest(csvUrl, other), context);
    expect(foreign.status).toBe(404);

    const ics = await calendar(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/calendar`),
      context,
    );
    expect(ics.status).toBe(200);
    expect(ics.headers.get("content-type")).toContain("text/calendar");
    expect(await ics.text()).toContain("SUMMARY:Keramik\\, Abend");

    const cancelled = await cancelEvent(
      new Request(`http://catchup.test/api/v1/events/${event.id}/cancel`, {
        method: "POST",
        headers: {
          cookie: withCsrfCookie(cookie),
          "x-catchup-request": "1",
          "x-catchup-csrf": CSRF_TOKEN,
        },
      }),
      context,
    );
    expect(cancelled.status).toBe(200);

    const gone = await calendar(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/calendar`),
      context,
    );
    expect(gone.status).toBe(404);

    const kept = await exportRegistrations(getRequest(csvUrl, cookie), context);
    expect(kept.status).toBe(200);
    expect(await kept.text()).toContain("anna.export@example.com");
  });

  it("keeps a link-only event out of the catalog and frees a seat when the organizer releases it", async () => {
    const cookie = await organizer("haus@laufgruppe.example");
    const closesAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    const event = await publish(cookie, {
      title: "Geschlossene Probe",
      capacity: 1,
      unlisted: true,
      guestQuestion: "Instrument dabei?",
      closesAt,
    });
    const context = { params: Promise.resolve({ id: event.id }) };

    const catalog = await listEvents(getRequest("http://catchup.test/api/v1/events?q=Geschlossene"));
    const listed = ((await readBody(catalog)).events as { id: string }[]) ?? [];
    expect(listed.some((item) => item.id === event.id)).toBe(false);

    const page = await getEvent(getRequest(`http://catchup.test/api/v1/events/${event.id}`), context);
    expect(page.status).toBe(200);
    expect(((await readBody(page)).event as { unlisted: boolean }).unlisted).toBe(true);

    const missing = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Lea Kurz",
        email: "lea.probe@example.com",
      }),
      context,
    );
    expect(missing.status).toBe(400);

    const joined = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Lea Kurz",
        email: "lea.probe@example.com",
        answer: "Cello",
      }),
      context,
    );
    expect(joined.status).toBe(201);
    const registrationId = ((await readBody(joined)).registration as { id: string }).id;

    const full = await addGuest(
      jsonRequest(
        `http://catchup.test/api/v1/events/${event.id}/registrations/add`,
        { name: "Noah Kurz", email: "noah.probe@example.com", answer: "Keine", note: "kommt später" },
        cookie,
      ),
      context,
    );
    expect(full.status).toBe(409);

    const released = await releaseSeat(
      new Request(
        `http://catchup.test/api/v1/events/${event.id}/registrations/${registrationId}/cancel`,
        {
          method: "POST",
          headers: {
            cookie: withCsrfCookie(cookie),
            "x-catchup-request": "1",
            "x-catchup-csrf": CSRF_TOKEN,
          },
        },
      ),
      { params: Promise.resolve({ id: event.id, registrationId }) },
    );
    expect(released.status).toBe(200);

    const again = await addGuest(
      jsonRequest(
        `http://catchup.test/api/v1/events/${event.id}/registrations/add`,
        { name: "Noah Kurz", email: "noah.probe@example.com", answer: "Keine", note: "kommt später" },
        cookie,
      ),
      context,
    );
    expect(again.status).toBe(201);

    const list = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, cookie),
      context,
    );
    const people = (await readBody(list)).registrations as {
      email: string;
      status: string;
      note: string | null;
    }[];
    expect(people.find((person) => person.email === "lea.probe@example.com")?.status).toBe("cancelled");
    expect(people.find((person) => person.email === "noah.probe@example.com")?.note).toBe("kommt später");
  });

  it("moves the first waitlist person up when a seat is freed", async () => {
    const cookie = await organizer("warteliste@example.com");
    const event = await publish(cookie, { capacity: 1 });
    const context = { params: Promise.resolve({ id: event.id }) };

    const tooEarly = await joinWaitlist(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/waitlist`, {
        name: "Zu früh",
        email: "frueh@example.com",
      }),
      context,
    );
    expect(tooEarly.status).toBe(409);

    const first = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Erste Person",
        email: "erste@example.com",
      }),
      context,
    );
    expect(first.status).toBe(201);

    const full = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Zweite Person",
        email: "zweite@example.com",
      }),
      context,
    );
    expect(full.status).toBe(409);

    const queued = await joinWaitlist(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/waitlist`, {
        name: "Wartende Person",
        email: "wartend@example.com",
      }),
      context,
    );
    expect(queued.status).toBe(201);
    expect((await readBody(queued)).position).toBe(1);

    const hidden = await listWaitlist(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/waitlist`),
      context,
    );
    expect(hidden.status).toBe(401);

    const visible = await listWaitlist(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/waitlist`, cookie),
      context,
    );
    expect(visible.status).toBe(200);

    const left = await leaveSeat(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations/leave`, {
        email: "erste@example.com",
      }),
      context,
    );
    expect(left.status).toBe(200);
    expect((await readBody(left)).promoted).toBe(true);

    const detail = await getEvent(
      getRequest(`http://catchup.test/api/v1/events/${event.id}`),
      context,
    );
    expect(((await readBody(detail)).event as { seatsRemaining: number }).seatsRemaining).toBe(0);

    const people = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, cookie),
      context,
    );
    const rows = (await readBody(people)).registrations as { email: string; status: string }[];
    expect(rows.find((person) => person.email === "wartend@example.com")?.status).toBe("confirmed");
    expect(rows.find((person) => person.email === "erste@example.com")?.status).toBe("cancelled");

    const again = await joinWaitlist(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/waitlist`, {
        name: "Späte Person",
        email: "spaet@example.com",
      }),
      context,
    );
    expect(again.status).toBe(201);

    const withdrawn = await leaveWaitlist(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/waitlist/leave`, {
        email: "spaet@example.com",
      }),
      context,
    );
    expect(withdrawn.status).toBe(200);

    const afterLeave = await listWaitlist(
      getRequest(`http://catchup.test/api/v1/events/${event.id}/waitlist`, cookie),
      context,
    );
    const waiting = (await readBody(afterLeave)).waitlist as { email: string }[];
    expect(waiting.some((person) => person.email === "spaet@example.com")).toBe(false);
  });
});
