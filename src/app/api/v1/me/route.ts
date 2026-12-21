import { endpoint, json, mutation, readJson } from "@/lib/http";
import {
  clearCookieHeader,
  requireOrganizer,
  sessionIdFromRequest,
  destroySession,
} from "@/lib/session";
import { deleteOrganizerAccount } from "@/services/auth-service";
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

export const DELETE = mutation(async (req) => {
  const organizer = await requireOrganizer(req);
  await deleteOrganizerAccount(organizer.id, await readJson(req));
  await destroySession(sessionIdFromRequest(req));
  const response = json({ message: "Das Konto ist gelöscht." });
  response.headers.append("set-cookie", clearCookieHeader(req));
  return response;
});
