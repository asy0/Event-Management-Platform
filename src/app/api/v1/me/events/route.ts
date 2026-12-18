import { endpoint, json } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { listOwnEvents } from "@/services/event-service";

export const GET = endpoint(async (req) => {
  const organizer = await requireOrganizer(req);
  return json({ events: await listOwnEvents(organizer.id) });
});
