import { json, mutation } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { releaseRegistration } from "@/services/event-service";

type Context = { params: Promise<{ id: string; registrationId: string }> };

export const POST = mutation(async (req, context: Context) => {
  const { id, registrationId } = await context.params;
  const organizer = await requireOrganizer(req);
  await releaseRegistration(organizer.id, id, registrationId);
  return json({ message: "Der Platz ist wieder frei." });
});
