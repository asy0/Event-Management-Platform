import { avatarOf, isAvatarId, type AvatarId } from "@/domain/avatars";
import { AppError, mapDbError } from "@/domain/errors";
import {
  isUuid,
  normalizeHttpsUrl,
  normalizeMultiline,
  normalizeText,
} from "@/domain/text";
import { sql } from "@/lib/db";
import { listOwnEvents } from "@/services/event-service";
import type { PublicEvent } from "@/domain/event";

export type OrganizerPublic = {
  id: string;
  name: string;
  bio: string | null;
  websiteUrl: string | null;
  avatar: AvatarId;
};

export type OrganizerAccount = OrganizerPublic & {
  email: string;
};

export type OrganizerOverview = {
  upcomingCount: number;
  bookedSeats: number;
  totalSeats: number;
  recentSignups: number;
  almostFull: number;
  recent: Array<{
    id: string;
    guestName: string;
    eventId: string;
    eventTitle: string;
    registeredAt: string;
  }>;
  attention: PublicEvent[];
};

type OrganizerRow = {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  website_url: string | null;
  avatar: string | null;
};

function toPublic(
  row: Pick<OrganizerRow, "id" | "name" | "bio" | "website_url" | "avatar">,
): OrganizerPublic {
  return {
    id: row.id,
    name: row.name,
    bio: row.bio,
    websiteUrl: row.website_url,
    avatar: avatarOf(row.avatar).id,
  };
}

function toAccount(row: OrganizerRow): OrganizerAccount {
  return {
    ...toPublic(row),
    email: row.email,
  };
}

export async function getOrganizerAccount(organizerId: string): Promise<OrganizerAccount> {
  assertId(organizerId);
  const rows = await sql<OrganizerRow>(
    `select id, name, email, bio, website_url, avatar
     from organizers
     where id = $1`,
    [organizerId],
  );
  const row = rows[0];
  if (!row) throw new AppError(404, "NOT_FOUND", "Veranstalter nicht gefunden.");
  return toAccount(row);
}

export async function getPublicOrganizer(organizerId: string): Promise<OrganizerPublic> {
  assertId(organizerId);
  const rows = await sql<OrganizerRow>(
    `select id, name, email, bio, website_url, avatar
     from organizers
     where id = $1`,
    [organizerId],
  );
  const row = rows[0];
  if (!row) throw new AppError(404, "NOT_FOUND", "Veranstalter nicht gefunden.");
  return toPublic(row);
}

export async function listPublicOrganizerEvents(organizerId: string): Promise<PublicEvent[]> {
  assertId(organizerId);
  const events = await listOwnEvents(organizerId);
  const now = Date.now();
  return events.filter(
    (event) =>
      event.status === "published" &&
      !event.unlisted &&
      new Date(event.startsAt).getTime() > now,
  );
}

export async function updateOrganizerProfile(
  organizerId: string,
  body: unknown,
): Promise<OrganizerAccount> {
  assertId(organizerId);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "VALIDATION", "Die Profildaten fehlen.");
  }
  const data = body as Record<string, unknown>;
  const name = normalizeText(data.name, 2, 100);
  if (!name) {
    throw new AppError(400, "VALIDATION", "Der Name braucht 2 bis 100 Zeichen.");
  }

  let bio: string | null = null;
  if (data.bio !== undefined && data.bio !== null && data.bio !== "") {
    bio = normalizeMultiline(data.bio, 1, 600);
    if (!bio) {
      throw new AppError(400, "VALIDATION", "Die Kurzinfo braucht 1 bis 600 Zeichen.");
    }
  }

  let websiteUrl: string | null = null;
  try {
    websiteUrl = normalizeHttpsUrl(data.websiteUrl, "Die Homepage");
  } catch (error) {
    throw new AppError(
      400,
      "VALIDATION",
      error instanceof Error ? error.message : "Die Homepage ist ungültig.",
    );
  }

  if (!isAvatarId(data.avatar)) {
    throw new AppError(400, "VALIDATION", "Diesen Avatar gibt es nicht.");
  }
  const avatar = data.avatar;

  try {
    await sql(
      `update organizers
       set name = $1,
           bio = $2,
           website_url = $3,
           avatar = $4
       where id = $5`,
      [name, bio, websiteUrl, avatar, organizerId],
    );
  } catch (error) {
    throw mapDbError(error);
  }
  return getOrganizerAccount(organizerId);
}

export async function getOrganizerOverview(organizerId: string): Promise<OrganizerOverview> {
  assertId(organizerId);
  const events = await listOwnEvents(organizerId);
  const now = Date.now();
  const upcoming = events.filter(
    (event) => event.status === "published" && new Date(event.startsAt).getTime() > now,
  );
  const bookedSeats = upcoming.reduce((sum, event) => sum + event.confirmedCount, 0);
  const totalSeats = upcoming.reduce((sum, event) => sum + event.capacity, 0);
  const attention = upcoming
    .filter((event) => {
      if (event.seatsRemaining <= 0) return true;
      const threshold = Math.max(2, Math.ceil(event.capacity * 0.15));
      return event.seatsRemaining <= threshold;
    })
    .slice(0, 5);

  const recentRows = await sql<{
    id: string;
    guest_name: string;
    event_id: string;
    event_title: string;
    registered_at: Date | string;
  }>(
    `select r.id, r.guest_name, e.id as event_id, e.title as event_title, r.registered_at
     from registrations r
     join events e on e.id = r.event_id
     where e.organizer_id = $1
       and r.status = 'confirmed'
     order by r.registered_at desc
     limit 8`,
    [organizerId],
  );

  const weekRows = await sql<{ n: number }>(
    `select count(*)::int as n
     from registrations r
     join events e on e.id = r.event_id
     where e.organizer_id = $1
       and r.status = 'confirmed'
       and r.registered_at > now() - interval '7 days'`,
    [organizerId],
  );

  return {
    upcomingCount: upcoming.length,
    bookedSeats,
    totalSeats,
    recentSignups: weekRows[0]?.n ?? 0,
    almostFull: attention.length,
    recent: recentRows.map((row) => ({
      id: row.id,
      guestName: row.guest_name,
      eventId: row.event_id,
      eventTitle: row.event_title,
      registeredAt: new Date(row.registered_at).toISOString(),
    })),
    attention,
  };
}

function assertId(id: string) {
  if (!isUuid(id)) {
    throw new AppError(400, "VALIDATION", "Die Kennung ist ungültig.");
  }
}
