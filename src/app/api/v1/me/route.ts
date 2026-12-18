import { endpoint, json, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import {
  getOrganizerAccount,
  updateOrganizerProfile,
} from "@/services/organizer-service";

export const GET = endpoint(async (req) => {
  const organizer = await requireOrganizer(req);
  return json({ organizer: await getOrganizerAccount(organizer.id) });
});

export const PATCH = mutation(async (req) => {
  const organizer = await requireOrganizer(req);
  const updated = await updateOrganizerProfile(organizer.id, await readJson(req));
  return json({ organizer: updated });
});
