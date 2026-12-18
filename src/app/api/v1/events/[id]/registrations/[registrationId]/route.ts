import { json, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { setRegistrationNote } from "@/services/event-service";

type Context = { params: Promise<{ id: string; registrationId: string }> };

export const PATCH = mutation(async (req, context: Context) => {
  const { id, registrationId } = await context.params;
  const organizer = await requireOrganizer(req);
  await setRegistrationNote(organizer.id, id, registrationId, await readJson(req));
  return json({ message: "Notiz gespeichert." });
});
