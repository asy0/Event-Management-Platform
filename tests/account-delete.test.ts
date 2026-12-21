import { describe, expect, it } from "vitest";
import { POST as registerAccount } from "../src/app/api/v1/auth/register/route";
import { POST as login } from "../src/app/api/v1/auth/login/route";
import { POST as createEvent } from "../src/app/api/v1/events/route";
import { GET as getEvent } from "../src/app/api/v1/events/[id]/route";
import { POST as registerGuest } from "../src/app/api/v1/events/[id]/registrations/route";
import { DELETE as deleteAccount, GET as getProfile } from "../src/app/api/v1/me/route";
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

function deleteRequest(cookie: string, password: string) {
  return new Request("http://catchup.test/api/v1/me", {
    method: "DELETE",
    headers: {
      "content-type": "application/json",
      "x-catchup-request": "1",
      "x-catchup-csrf": CSRF_TOKEN,
      cookie: withCsrfCookie(cookie),
    },
    body: JSON.stringify({ password }),
  });
}

describe("account deletion", () => {
  it("keeps the account when the password is wrong and removes it with its events afterwards", async () => {
    const cookie = await organizer("weg@example.com");
    const other = await organizer("bleibt@example.com");
    const created = await createEvent(
      jsonRequest("http://catchup.test/api/v1/events", eventBody({ title: "Letzter Termin" }), cookie),
    );
    expect(created.status).toBe(201);
    const eventId = ((await readBody(created)).event as { id: string }).id;
    const guest = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, {
        name: "Lea Kurz",
        email: "lea.weg@example.com",
      }),
      { params: Promise.resolve({ id: eventId }) },
    );
    expect(guest.status).toBe(201);

    const refused = await deleteAccount(deleteRequest(cookie, "falsch-12345"));
    expect(refused.status).toBe(401);
    const stillThere = await getProfile(getRequest("http://catchup.test/api/v1/me", cookie));
    expect(stillThere.status).toBe(200);

    const removed = await deleteAccount(deleteRequest(cookie, "Laufgruppe2026"));
    expect(removed.status).toBe(200);
    expect(removed.headers.get("set-cookie")).toContain("Max-Age=0");

    const gone = await getProfile(getRequest("http://catchup.test/api/v1/me", cookie));
    expect(gone.status).toBe(401);

    const loginAgain = await login(
      jsonRequest("http://catchup.test/api/v1/auth/login", {
        email: "weg@example.com",
        password: "Laufgruppe2026",
      }),
    );
    expect(loginAgain.status).toBe(401);

    const event = await getEvent(getRequest(`http://catchup.test/api/v1/events/${eventId}`), {
      params: Promise.resolve({ id: eventId }),
    });
    expect(event.status).toBe(404);

    const leftovers = await sql<{ n: number | string }>(
      "select count(*)::int as n from registrations where guest_email = $1",
      ["lea.weg@example.com"],
    );
    expect(Number(leftovers[0]?.n)).toBe(0);

    const kept = await getProfile(getRequest("http://catchup.test/api/v1/me", other));
    expect(kept.status).toBe(200);
  });
});
