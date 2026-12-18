import { json, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { addRegistration } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const POST = mutation(async (req, context: Context) => {
  const { id } = await context.params;
  const organizer = await requireOrganizer(req);
  const result = await addRegistration(organizer.id, id, await readJson(req));
  return json({ seatsRemaining: result.seatsRemaining, message: "Anmeldung gespeichert." }, 201);
});
