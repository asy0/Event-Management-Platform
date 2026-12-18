import { endpoint, json, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { getPublicEvent, updateEvent } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const GET = endpoint(async (_req, context: Context) => {
  const { id } = await context.params;
  return json({ event: await getPublicEvent(id) });
});

export const PATCH = mutation(async (req, context: Context) => {
  const { id } = await context.params;
  const organizer = await requireOrganizer(req);
  const event = await updateEvent(organizer.id, id, await readJson(req));
  return json({ event });
});
