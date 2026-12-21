import { describe, expect, it } from "vitest";
import { POST as registerAccount } from "../src/app/api/v1/auth/register/route";
import { POST as createEvent } from "../src/app/api/v1/events/route";
import { POST as registerGuest } from "../src/app/api/v1/events/[id]/registrations/route";
import { GET as listRegistrations } from "../src/app/api/v1/events/[id]/registrations/route";
import { PATCH as setNote } from "../src/app/api/v1/events/[id]/registrations/[registrationId]/route";
import { GET as health } from "../src/app/api/v1/health/route";
import { GET as getProfile, PATCH as updateProfile } from "../src/app/api/v1/me/route";
import { GET as listOwn } from "../src/app/api/v1/me/events/route";
import { GET as listFollows, PUT as replaceFollows } from "../src/app/api/v1/me/follows/route";
import { getPublicOrganizer } from "../src/services/organizer-service";
import {
  CSRF_TOKEN,
  cookieFrom,
  eventBody,
  getRequest,
  jsonRequest,
  readBody,
  withCsrfCookie,
} from "./helpers";

async function organizer(email: string, name = "Jonas Leitner") {
  const response = await registerAccount(
    jsonRequest("http://catchup.test/api/v1/auth/register", {
      name,
      email,
      password: "Laufgruppe2026",
    }),
  );
  expect(response.status).toBe(201);
  const body = await readBody(response);
  return {
    cookie: cookieFrom(response),
    id: (body.organizer as { id: string }).id,
  };
}

function patchRequest(url: string, body: unknown, cookie?: string) {
  return new Request(url, {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
      "x-catchup-request": "1",
      "x-catchup-csrf": CSRF_TOKEN,
      cookie: withCsrfCookie(cookie),
    },
    body: JSON.stringify(body),
  });
}

describe("health, profile, follows and notes", () => {
  it("answers health and keeps the profile private", async () => {
    const alive = await health(getRequest("http://catchup.test/api/v1/health"));
    expect(alive.status).toBe(200);
    expect(await readBody(alive)).toEqual({ status: "ok", application: "CatchUp" });

    const anonymous = await getProfile(getRequest("http://catchup.test/api/v1/me"));
    expect(anonymous.status).toBe(401);

    const account = await organizer("profil@example.com", "Laufgruppe Donau");
    const profile = await getProfile(getRequest("http://catchup.test/api/v1/me", account.cookie));
    expect(profile.status).toBe(200);
    const loaded = (await readBody(profile)).organizer as {
      email: string;
      name: string;
      avatar: string;
    };
    expect(loaded.email).toBe("profil@example.com");
    expect(loaded.name).toBe("Laufgruppe Donau");
    expect(loaded).not.toHaveProperty("password_hash");

    const saved = await updateProfile(
      patchRequest(
        "http://catchup.test/api/v1/me",
        {
          name: "Laufgruppe Donaukanal",
          bio: "Dienstags am Kanal.",
          websiteUrl: "https://example.com/laufgruppe",
          avatar: "leaf",
        },
        account.cookie,
      ),
    );
    expect(saved.status).toBe(200);
    const updated = (await readBody(saved)).organizer as {
      name: string;
      bio: string;
      websiteUrl: string;
      avatar: string;
    };
    expect(updated.name).toBe("Laufgruppe Donaukanal");
    expect(updated.bio).toBe("Dienstags am Kanal.");
    expect(updated.websiteUrl).toBe("https://example.com/laufgruppe");
    expect(updated.avatar).toBe("leaf");

    const rejected = await updateProfile(
      patchRequest(
        "http://catchup.test/api/v1/me",
        { name: "X", avatar: "leaf" },
        account.cookie,
      ),
    );
    expect(rejected.status).toBe(400);

    const own = await listOwn(getRequest("http://catchup.test/api/v1/me/events", account.cookie));
    expect(own.status).toBe(200);
    expect((await readBody(own)).events).toEqual([]);
  });

  it("stores follows on the account and drops unknown organizers", async () => {
    const follower = await organizer("folgt@example.com", "Mira Sommer");
    const target = await organizer("ziel@example.com", "WUK Werkstatt");

    const anonymous = await listFollows(getRequest("http://catchup.test/api/v1/me/follows"));
    expect(anonymous.status).toBe(401);

    const saved = await replaceFollows(
      new Request("http://catchup.test/api/v1/me/follows", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          "x-catchup-request": "1",
          "x-catchup-csrf": CSRF_TOKEN,
          cookie: withCsrfCookie(follower.cookie),
        },
        body: JSON.stringify({
          follows: [
            {
              id: target.id,
              name: "WUK Werkstatt",
              followedAt: "2026-12-01T10:00:00.000Z",
              knownEventIds: [],
            },
            {
              id: follower.id,
              name: "Mira Sommer",
              followedAt: "2026-12-01T10:00:00.000Z",
              knownEventIds: [],
            },
            {
              id: "10000000-0000-4000-8000-000000000099",
              name: "Gibt es nicht",
              followedAt: "2026-12-01T10:00:00.000Z",
              knownEventIds: [],
            },
          ],
        }),
      }),
    );
    expect(saved.status).toBe(200);
    const follows = (await readBody(saved)).follows as { id: string; name: string }[];
    expect(follows).toHaveLength(1);
    expect(follows[0]?.id).toBe(target.id);
    expect(follows[0]?.name).toBe("WUK Werkstatt");

    const listed = await listFollows(
      getRequest("http://catchup.test/api/v1/me/follows", follower.cookie),
    );
    expect(listed.status).toBe(200);
    expect(((await readBody(listed)).follows as { id: string }[]).map((item) => item.id)).toEqual([
      target.id,
    ]);

    const shown = await getPublicOrganizer(target.id);
    expect(shown.name).toBe("WUK Werkstatt");
    expect(shown).not.toHaveProperty("email");
  });

  it("lets the owner store a note and hides it from strangers", async () => {
    const owner = await organizer("notiz@example.com");
    const stranger = await organizer("fremd@example.com", "Andere Gruppe");
    const created = await createEvent(
      jsonRequest("http://catchup.test/api/v1/events", eventBody(), owner.cookie),
    );
    expect(created.status).toBe(201);
    const eventId = ((await readBody(created)).event as { id: string }).id;

    const guest = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, {
        name: "Lea Kurz",
        email: "lea.notiz@example.com",
      }),
      { params: Promise.resolve({ id: eventId }) },
    );
    expect(guest.status).toBe(201);

    const list = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, owner.cookie),
      { params: Promise.resolve({ id: eventId }) },
    );
    const registrationId = (
      (await readBody(list)).registrations as { id: string; email: string }[]
    ).find((person) => person.email === "lea.notiz@example.com")?.id;
    expect(registrationId).toBeTruthy();

    const saved = await setNote(
      patchRequest(
        `http://catchup.test/api/v1/events/${eventId}/registrations/${registrationId}`,
        { note: "kommt mit dem Rad" },
        owner.cookie,
      ),
      { params: Promise.resolve({ id: eventId, registrationId: registrationId! }) },
    );
    expect(saved.status).toBe(200);

    const again = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, owner.cookie),
      { params: Promise.resolve({ id: eventId }) },
    );
    const row = (
      (await readBody(again)).registrations as { email: string; note: string | null }[]
    ).find((person) => person.email === "lea.notiz@example.com");
    expect(row?.note).toBe("kommt mit dem Rad");

    const hidden = await setNote(
      patchRequest(
        `http://catchup.test/api/v1/events/${eventId}/registrations/${registrationId}`,
        { note: "fremd" },
        stranger.cookie,
      ),
      { params: Promise.resolve({ id: eventId, registrationId: registrationId! }) },
    );
    expect(hidden.status).toBe(404);

    const unchanged = await listRegistrations(
      getRequest(`http://catchup.test/api/v1/events/${eventId}/registrations`, owner.cookie),
      { params: Promise.resolve({ id: eventId }) },
    );
    const still = (
      (await readBody(unchanged)).registrations as { email: string; note: string | null }[]
    ).find((person) => person.email === "lea.notiz@example.com");
    expect(still?.note).toBe("kommt mit dem Rad");
  });
});
