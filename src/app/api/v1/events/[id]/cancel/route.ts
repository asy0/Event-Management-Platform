import { json, mutation } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { cancelEvent } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const POST = mutation(async (req, context: Context) => {
  const { id } = await context.params;
  const organizer = await requireOrganizer(req);
  const event = await cancelEvent(organizer.id, id);
  return json({ event });
});
