import { json, endpoint, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { listRegistrations, registerGuest } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const GET = endpoint(async (req, context: Context) => {
  const { id } = await context.params;
  const organizer = await requireOrganizer(req);
  const registrations = await listRegistrations(organizer.id, id);
  return json({ registrations });
});

export const POST = mutation(async (req, context: Context) => {
  const { id } = await context.params;
  const result = await registerGuest(id, await readJson(req));
  return json(
    {
      registration: {
        id: result.registrationId,
        eventId: id,
        status: "confirmed",
      },
      seatsRemaining: result.seatsRemaining,
      message: "Anmeldung gespeichert.",
    },
    201,
  );
});
