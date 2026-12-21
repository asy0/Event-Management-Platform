import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { POST as registerAccount } from "../src/app/api/v1/auth/register/route";
import { POST as login } from "../src/app/api/v1/auth/login/route";
import { POST as logout } from "../src/app/api/v1/auth/logout/route";
import { GET as session } from "../src/app/api/v1/auth/session/route";
import { GET as listEvents, POST as createEvent } from "../src/app/api/v1/events/route";
import { GET as getEvent } from "../src/app/api/v1/events/[id]/route";
import { GET as ownEvents } from "../src/app/api/v1/me/events/route";
import {
  GET as listRegistrations,
  POST as registerGuest,
} from "../src/app/api/v1/events/[id]/registrations/route";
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

async function openAccount(email: string) {
  const response = await registerAccount(
    jsonRequest("http://catchup.test/api/v1/auth/register", {
      name: "Maria Berger",
      email,
      password: "Winterlauf2026",
    }),
  );
  expect(response.status).toBe(201);
  const body = await readBody(response);
  expect(JSON.stringify(body)).not.toContain("password_hash");
  expect(JSON.stringify(body)).not.toContain("$2");
  return cookieFrom(response);
}

describe("integration: one complete registration", () => {
  it("lets an organizer publish a workshop and see the guest afterwards", async () => {
    const cookie = await openAccount("maria.flow@atelier-nord.example");

    const created = await createEvent(
      jsonRequest("http://catchup.test/api/v1/events", eventBody({ capacity: 2 }), cookie),
    );
    expect(created.status).toBe(201);
    const eventId = ((await readBody(created)).event as { id: string }).id;

    const list = await listEvents(
      getRequest("http://catchup.test/api/v1/events?q=Keramik"),
    );
    const listed = (await readBody(list)).events as Array<{ id: string }>;
    expect(listed.map((event) => event.id)).toEqual([eventId]);

    const detail = await getEvent(
      getRequest(`http://catchup.test/api/v1/events/${eventId}`),
      { params: Promise.resolve({ id: eventId }) },
    );
    expect(detail.status).toBe(200);
    expect(JSON.stringify(await readBody(detail))).not.toMatch(/@/);

    const guest = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, {
        name: "Anna Müller",
        email: "Anna@Example.com",
      }),
      { params: Promise.resolve({ id: eventId }) },
    );
    expect(guest.status).toBe(201);
    expect((await readBody(guest)).seatsRemaining).toBe(1);

    const duplicate = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, {
        name: "Anna",
        email: "anna@example.com",
      }),
      { params: Promise.resolve({ id: eventId }) },
    );
    expect((await readBody(duplicate)).error?.code).toBe("ALREADY_REGISTERED");

    const stored = await sql<{ n: number }>(
      "select count(*)::int as n from registrations where event_id = $1",
      [eventId],
    );
    expect(Number(stored[0]?.n)).toBe(1);

    const hidden = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`),
      { params: Promise.resolve({ id: eventId }) },
    );
    expect(hidden.status).toBe(401);

    const visible = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, cookie),
      { params: Promise.resolve({ id: eventId }) },
    );
    const registrations = (await readBody(visible)).registrations as Array<{
      name: string;
      email: string;
    }>;
    expect(registrations).toEqual([
      {
        id: expect.any(String),
        name: "Anna Müller",
        email: "anna@example.com",
        registeredAt: expect.any(String),
        status: "confirmed",
        answer: null,
        note: null,
      },
    ]);

    const closed = await logout(
      new Request("http://catchup.test/api/v1/auth/logout", {
        method: "POST",
        headers: {
          cookie: withCsrfCookie(cookie),
          "x-catchup-request": "1",
          "x-catchup-csrf": CSRF_TOKEN,
        },
      }),
    );
    expect(
      (
        await session(
          getRequest("http://catchup.test/api/v1/auth/session", cookieFrom(closed)),
        )
      ).status,
    ).toBe(401);

    const again = await login(
      jsonRequest("http://catchup.test/api/v1/auth/login", {
        email: "maria.flow@atelier-nord.example",
        password: "Winterlauf2026",
      }),
    );
    const mine = await ownEvents(
      getRequest("http://catchup.test/api/v1/me/events", cookieFrom(again)),
    );
    const events = (await readBody(mine)).events as Array<{
      id: string;
      confirmedCount: number;
    }>;
    expect(events.find((event) => event.id === eventId)?.confirmedCount).toBe(1);
  });
});

describe("integration: capacity is enforced in the database", () => {
  it("stops a raw insert past capacity and a capacity cut below the list", async () => {
    const cookie = await openAccount("trigger@atelier-nord.example");
    const created = await createEvent(
      jsonRequest(
        "http://catchup.test/api/v1/events",
        eventBody({ capacity: 2, title: "Zwei Plätze" }),
        cookie,
      ),
    );
    const eventId = ((await readBody(created)).event as { id: string }).id;

    for (const email of ["lea@example.com", "noah@example.com"]) {
      await sql(
        `insert into registrations (id, event_id, guest_name, guest_email)
         values ($1, $2, $3, $4)`,
        [randomUUID(), eventId, "Gast", email],
      );
    }

    await expect(
      sql(
        `insert into registrations (id, event_id, guest_name, guest_email)
         values ($1, $2, 'Zu viel', 'zuviel@example.com')`,
        [randomUUID(), eventId],
      ),
    ).rejects.toThrow(/EVENT_FULL/);

    await expect(
      sql("update events set capacity = 1 where id = $1", [eventId]),
    ).rejects.toThrow(/CAPACITY_TOO_LOW/);

    const count = await sql<{ n: number }>(
      "select count(*)::int as n from registrations where event_id = $1",
      [eventId],
    );
    expect(Number(count[0]?.n)).toBe(2);
  });
});
