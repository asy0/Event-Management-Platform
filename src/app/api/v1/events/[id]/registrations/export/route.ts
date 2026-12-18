import { registrationsCsv } from "@/domain/export";
import { endpoint } from "@/lib/http";
import { requireOrganizer } from "@/lib/session";
import { getOwnEvent, listRegistrations } from "@/services/event-service";

type Context = { params: Promise<{ id: string }> };

export const GET = endpoint(async (req, context: Context) => {
  const organizer = await requireOrganizer(req);
  const { id } = await context.params;
  const event = await getOwnEvent(organizer.id, id);
  const rows = await listRegistrations(organizer.id, id);
  return new Response(
    registrationsCsv(
      rows.map((row) => ({
        name: row.name,
        email: row.email,
        registeredAt: row.registeredAt,
        status: row.status,
        answer: row.answer ?? "",
      })),
    ),
    {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="teilnehmende-${event.id}.csv"`,
      "cache-control": "private, no-store",
    },
  });
});
