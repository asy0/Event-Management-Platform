import { describe, expect, it } from "vitest";
import { POST as registerAccount } from "../src/app/api/v1/auth/register/route";
import { POST as createEvent } from "../src/app/api/v1/events/route";
import { POST as registerGuest } from "../src/app/api/v1/events/[id]/registrations/route";
import {
  getOrganizerAccount,
  getOrganizerOverview,
  getPublicOrganizer,
  listPublicOrganizerEvents,
  updateOrganizerProfile,
} from "../src/services/organizer-service";
import { cookieFrom, eventBody, jsonRequest, readBody } from "./helpers";

async function organizer(email: string) {
  const response = await registerAccount(
    jsonRequest("http://catchup.test/api/v1/auth/register", {
      name: "Mira Sommer",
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

describe("organizer profile", () => {
  it("speichert Bio, Homepage und Avatar und zeigt sie ohne E-Mail", async () => {
    const account = await organizer("profil@example.com");
    const saved = await updateOrganizerProfile(account.id, {
      name: "Mira Sommer",
      bio: "Werkstatt am Yppenplatz.",
      websiteUrl: "https://mira.example",
      avatar: "leaf",
    });
    expect(saved.bio).toBe("Werkstatt am Yppenplatz.");
    expect(saved.websiteUrl).toBe("https://mira.example");
    expect(saved.avatar).toBe("leaf");
    expect(saved.email).toBe("profil@example.com");

    const publicProfile = await getPublicOrganizer(account.id);
    expect(publicProfile).toEqual({
      id: account.id,
      name: "Mira Sommer",
      bio: "Werkstatt am Yppenplatz.",
      websiteUrl: "https://mira.example",
      avatar: "leaf",
    });
    expect(JSON.stringify(publicProfile)).not.toContain("profil@example.com");
  });

  it("lehnt ungültige Profildaten und eine unbekannte Kennung ab", async () => {
    const account = await organizer("profil-fehler@example.com");
    await expect(updateOrganizerProfile(account.id, null)).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION",
    });
    await expect(
      updateOrganizerProfile(account.id, { name: "M", avatar: "leaf" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      updateOrganizerProfile(account.id, {
        name: "Mira Sommer",
        bio: "",
        websiteUrl: "http://mira.example",
        avatar: "leaf",
      }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      updateOrganizerProfile(account.id, {
        name: "Mira Sommer",
        avatar: "rakete",
      }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(getOrganizerAccount("keine-uuid")).rejects.toMatchObject({ status: 400 });
    await expect(
      getPublicOrganizer("10000000-0000-4000-8000-000000000099"),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("zählt kommende Termine, Anmeldungen und knappe Plätze", async () => {
    const account = await organizer("uebersicht@example.com");
    const created = await createEvent(
      jsonRequest(
        "http://catchup.test/api/v1/events",
        eventBody({ title: "Offene Werkstatt", capacity: 2 }),
        account.cookie,
      ),
    );
    expect(created.status).toBe(201);
    const event = (await readBody(created)).event as { id: string };

    const booked = await registerGuest(
      jsonRequest(`http://catchup.test/api/v1/events/${event.id}/registrations`, {
        name: "Lea Kurz",
        email: "lea.uebersicht@example.com",
      }),
      { params: Promise.resolve({ id: event.id }) },
    );
    expect(booked.status).toBe(201);

    const overview = await getOrganizerOverview(account.id);
    expect(overview.upcomingCount).toBe(1);
    expect(overview.bookedSeats).toBe(1);
    expect(overview.totalSeats).toBe(2);
    expect(overview.recentSignups).toBe(1);
    expect(overview.almostFull).toBe(1);
    expect(overview.recent[0]?.guestName).toBe("Lea Kurz");
    expect(overview.attention[0]?.id).toBe(event.id);

    const listed = await listPublicOrganizerEvents(account.id);
    expect(listed.map((item) => item.title)).toContain("Offene Werkstatt");
  });
});
