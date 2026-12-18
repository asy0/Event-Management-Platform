import { endpoint, json, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import {
  listAccountFollows,
  replaceAccountFollows,
} from "@/services/follow-service";

export const GET = endpoint(async (req) => {
  const organizer = await requireOrganizer(req);
  return json({ follows: await listAccountFollows(organizer.id) });
});

export const PUT = mutation(async (req) => {
  const organizer = await requireOrganizer(req);
  const follows = await replaceAccountFollows(organizer.id, await readJson(req));
  return json({ follows });
});
