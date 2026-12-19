import { json, endpoint, mutation, readJson } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { joinWaitlist, listWaitlist } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const GET = endpoint(async (req, context: Context) => {
  const { id } = await context.params;
  const organizer = await requireOrganizer(req);
  const waitlist = await listWaitlist(organizer.id, id);
  return json({ waitlist });
});

export const POST = mutation(async (req, context: Context) => {
  const { id } = await context.params;
  const result = await joinWaitlist(id, await readJson(req));
  return json(
    {
      position: result.position,
      message: "Du stehst auf der Warteliste.",
    },
    201,
  );
});
