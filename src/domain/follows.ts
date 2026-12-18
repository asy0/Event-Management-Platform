import { isUuid } from "@/domain/text";

export const FOLLOWS_LIMIT = 30;

export type FollowedOrganizer = {
  id: string;
  name: string;
  followedAt: string;
  knownEventIds: string[];
};

export function parseFollows(raw: string | null): FollowedOrganizer[] {
  if (!raw) return [];
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];

  const seen = new Set<string>();
  const follows: FollowedOrganizer[] = [];
  for (const item of value) {
    const follow = asFollow(item);
    if (!follow || seen.has(follow.id)) continue;
    seen.add(follow.id);
    follows.push(follow);
    if (follows.length >= FOLLOWS_LIMIT) break;
  }
  return follows;
}

export function toggleFollow(
  list: readonly FollowedOrganizer[],
  organizer: { id: string; name: string },
  knownEventIds: string[] = [],
): FollowedOrganizer[] {
  if (list.some((item) => item.id === organizer.id)) {
    return list.filter((item) => item.id !== organizer.id);
  }
  const now = new Date().toISOString();
  return [
    {
      id: organizer.id,
      name: organizer.name,
      followedAt: now,
      knownEventIds: knownEventIds.filter((id) => isUuid(id)).slice(0, 100),
    },
    ...list,
  ].slice(0, FOLLOWS_LIMIT);
}

export function markFollowSeen(
  list: readonly FollowedOrganizer[],
  organizerId: string,
  knownEventIds: string[],
): FollowedOrganizer[] {
  return list.map((item) =>
    item.id === organizerId
      ? {
          ...item,
          knownEventIds: knownEventIds.filter((id) => isUuid(id)).slice(0, 100),
        }
      : item,
  );
}

export function markAllFollowsSeen(
  list: readonly FollowedOrganizer[],
  byOrganizer: ReadonlyMap<string, string[]>,
): FollowedOrganizer[] {
  return list.map((item) => {
    const ids = byOrganizer.get(item.id);
    if (!ids) return item;
    return {
      ...item,
      knownEventIds: ids.filter((id) => isUuid(id)).slice(0, 100),
    };
  });
}

export function newEventCount(
  follow: FollowedOrganizer,
  liveIds: readonly string[],
): number {
  const known = new Set(follow.knownEventIds);
  return liveIds.filter((id) => !known.has(id)).length;
}

/** Merge browser and account follows. Seen event ids are united so „Neu“ nicht doppelt kommt. */
export function mergeFollows(
  local: readonly FollowedOrganizer[],
  remote: readonly FollowedOrganizer[],
): FollowedOrganizer[] {
  const map = new Map<string, FollowedOrganizer>();
  for (const item of [...remote, ...local]) {
    const prev = map.get(item.id);
    if (!prev) {
      map.set(item.id, {
        ...item,
        knownEventIds: item.knownEventIds.slice(0, 100),
      });
      continue;
    }
    const known = new Set([...prev.knownEventIds, ...item.knownEventIds]);
    map.set(item.id, {
      id: item.id,
      name: item.name.length >= prev.name.length ? item.name : prev.name,
      followedAt: prev.followedAt <= item.followedAt ? prev.followedAt : item.followedAt,
      knownEventIds: [...known].slice(0, 100),
    });
  }
  return [...map.values()]
    .sort((a, b) => (a.followedAt < b.followedAt ? 1 : -1))
    .slice(0, FOLLOWS_LIMIT);
}

export function parseFollowsBody(body: unknown): FollowedOrganizer[] {
  if (!body || typeof body !== "object" || Array.isArray(body)) return [];
  const data = body as Record<string, unknown>;
  if (!Array.isArray(data.follows)) return [];
  return parseFollows(JSON.stringify(data.follows));
}

function asFollow(value: unknown): FollowedOrganizer | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (typeof data.id !== "string" || !isUuid(data.id)) return null;
  if (typeof data.name !== "string" || data.name.length < 1 || data.name.length > 200) {
    return null;
  }
  if (typeof data.followedAt !== "string" || Number.isNaN(Date.parse(data.followedAt))) {
    return null;
  }
  const knownEventIds = Array.isArray(data.knownEventIds)
    ? data.knownEventIds.filter((id): id is string => typeof id === "string" && isUuid(id)).slice(0, 100)
    : [];
  return {
    id: data.id,
    name: data.name,
    followedAt: data.followedAt,
    knownEventIds,
  };
}
