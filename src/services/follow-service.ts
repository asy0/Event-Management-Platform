import { AppError, mapDbError } from "@/domain/errors";
import {
  FOLLOWS_LIMIT,
  parseFollowsBody,
  type FollowedOrganizer,
} from "@/domain/follows";
import { isUuid } from "@/domain/text";
import { sql, withTransaction } from "@/lib/db";

type FollowRow = {
  target_id: string;
  name: string;
  followed_at: Date | string;
  known_event_ids: unknown;
};

function knownIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((id): id is string => typeof id === "string" && isUuid(id))
    .slice(0, 100);
}

function toFollow(row: FollowRow): FollowedOrganizer {
  return {
    id: row.target_id,
    name: row.name,
    followedAt: new Date(row.followed_at).toISOString(),
    knownEventIds: knownIds(row.known_event_ids),
  };
}

export async function listAccountFollows(followerId: string): Promise<FollowedOrganizer[]> {
  assertId(followerId);
  const rows = await sql<FollowRow>(
    `select f.target_id, o.name, f.followed_at, f.known_event_ids
     from organizer_follows f
     join organizers o on o.id = f.target_id
     where f.follower_id = $1
     order by f.followed_at desc
     limit $2`,
    [followerId, FOLLOWS_LIMIT],
  );
  return rows.map(toFollow);
}

export async function replaceAccountFollows(
  followerId: string,
  body: unknown,
): Promise<FollowedOrganizer[]> {
  assertId(followerId);
  const follows = parseFollowsBody(body).filter((item) => item.id !== followerId);
  if (follows.length > FOLLOWS_LIMIT) {
    throw new AppError(400, "VALIDATION", "Zu viele Folgen auf einmal.");
  }

  let valid = follows;
  if (follows.length > 0) {
    const placeholders = follows.map((_, index) => `$${index + 1}`).join(", ");
    const existing = await sql<{ id: string }>(
      `select id from organizers where id in (${placeholders})`,
      follows.map((item) => item.id),
    );
    const ok = new Set(existing.map((row) => row.id));
    valid = follows.filter((item) => ok.has(item.id));
  }

  try {
    await withTransaction(async (query) => {
      await query("delete from organizer_follows where follower_id = $1", [followerId]);
      for (const item of valid) {
        await query(
          `insert into organizer_follows (follower_id, target_id, followed_at, known_event_ids)
           values ($1, $2, $3::timestamptz, $4::jsonb)`,
          [
            followerId,
            item.id,
            item.followedAt,
            JSON.stringify(item.knownEventIds),
          ],
        );
      }
    });
  } catch (error) {
    throw mapDbError(error);
  }
  return listAccountFollows(followerId);
}

function assertId(id: string) {
  if (!isUuid(id)) {
    throw new AppError(400, "VALIDATION", "Die Kennung ist ungültig.");
  }
}
