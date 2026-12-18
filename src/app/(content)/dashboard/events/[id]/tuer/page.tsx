import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { AppError } from "@/domain/errors";
import { formatLong } from "@/domain/time";
import { PrintButton } from "@/components/print-button";
import { currentOrganizer } from "@/lib/current";
import { getOwnEvent, listRegistrations } from "@/services/event-service";

export const metadata = { title: "Namen für die Tür" };

export default function DoorPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-40 rounded-xl bg-muted" />}>
      <Door params={params} />
    </Suspense>
  );
}

async function Door({ params }: { params: Promise<{ id: string }> }) {
  await io();
  const organizer = await currentOrganizer();
  if (!organizer) redirect("/login");
  const { id } = await params;
  let event;
  try {
    event = await getOwnEvent(organizer.id, id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
  const people = (await listRegistrations(organizer.id, id)).filter(
    (person) => person.status === "confirmed",
  );

  return (
    <div className="grid gap-6">
      <p className="print:hidden">
        <Link href={`/dashboard/events/${event.id}`} className="text-sm underline underline-offset-4">
          Zurück zur Veranstaltung
        </Link>
      </p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl tracking-tight">{event.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {formatLong(event.startsAt)} · {event.location}
          </p>
          <p className="text-sm text-muted-foreground">
            {people.length} von {event.capacity} Namen
          </p>
        </div>
        <PrintButton />
      </div>
      {people.length === 0 ? (
        <p>Noch keine Anmeldung.</p>
      ) : (
        <ol className="grid gap-2 text-lg">
          {people.map((person, index) => (
            <li key={person.id} className="flex gap-4 border-b border-border py-2">
              <span className="w-8 text-muted-foreground">{index + 1}</span>
              <span className="w-6">☐</span>
              <span>{person.name}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
