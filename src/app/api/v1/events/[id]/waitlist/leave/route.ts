import { json, mutation, readJson } from "@/lib/http";
import { leaveWaitlist } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const POST = mutation(async (req, context: Context) => {
  const { id } = await context.params;
  await leaveWaitlist(id, await readJson(req));
  return json({ message: "Du stehst nicht mehr auf der Warteliste." });
});
