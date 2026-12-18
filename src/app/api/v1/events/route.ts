import { endpoint, json, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { createEvent, listPublicEvents } from "@/services/event-service";

export const GET = endpoint(async (req) => {
  const url = new URL(req.url);
  const events = await listPublicEvents({
    q: url.searchParams.get("q"),
    category: url.searchParams.get("category"),
    price: url.searchParams.get("price"),
    organizer: url.searchParams.getAll("organizer"),
  });
  return json({ events });
});

export const POST = mutation(async (req) => {
  const organizer = await requireOrganizer(req);
  const event = await createEvent(organizer.id, await readJson(req));
  return json({ event }, 201);
});
