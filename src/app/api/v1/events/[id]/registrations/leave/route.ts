import { json, mutation, readJson } from "@/lib/http";
import { leaveRegistration } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const POST = mutation(async (req, context: Context) => {
  const { id } = await context.params;
  const result = await leaveRegistration(id, await readJson(req));
  return json({
    promoted: result.promoted,
    message: result.promoted
      ? "Dein Platz ist frei. Die nächste Person von der Warteliste ist nachgerückt."
      : "Dein Platz ist frei.",
  });
});
