import { eventCalendar } from "@/domain/export";
import { endpoint } from "@/lib/http";
import { getPublicEvent } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const GET = endpoint(async (_req, context: Context) => {
  const { id } = await context.params;
  const event = await getPublicEvent(id);
  return new Response(eventCalendar(event), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="catchup-${event.id}.ics"`,
      "cache-control": "no-store",
    },
  });
});
