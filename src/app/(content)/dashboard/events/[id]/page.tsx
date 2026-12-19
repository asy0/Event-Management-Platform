import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { Eye } from "lucide-react";
import { AppError } from "@/domain/errors";
import { utcToWall } from "@/domain/time";
import { CancelEvent } from "@/components/cancel-event";
import { EventForm } from "@/components/event-form";
import { EventCover } from "@/components/event-cover";
import { Participants } from "@/components/participants";
import { SeatMeter } from "@/components/seat-meter";
import { ShareEvent } from "@/components/share-event";
import { mapsHref } from "@/domain/place";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { sql } from "@/lib/db";
import { currentOrganizer } from "@/lib/current";
import { getOwnEvent, listRegistrations, listWaitlist } from "@/services/event-service";

export const metadata = { title: "Veranstaltung bearbeiten" };

export default function ManageEventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-muted" />}>
      <Manage params={params} />
    </Suspense>
  );
}

async function Manage({ params }: { params: Promise<{ id: string }> }) {
  await io();
  const organizer = await currentOrganizer();
  if (!organizer) redirect("/login");
  const { id } = await params;
  const clock = await sql<{ now: string | Date }>("select now() as now");
  const now = new Date(clock[0].now).getTime();

  let event;
  try {
    event = await getOwnEvent(organizer.id, id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }

  const registrations = await listRegistrations(organizer.id, id);
  const waitlist = await listWaitlist(organizer.id, id);
  const started = new Date(event.startsAt).getTime() <= now;
  const editable = event.status === "published" && !started;

  const publicPath = `/events/${event.id}`;

  return (
    <div className="grid gap-10">
      <div className="grid gap-4">
        <p className="text-sm text-muted-foreground">
          <Link href="/dashboard" className="underline underline-offset-4">
            Arbeitsbereich
          </Link>
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="font-heading text-4xl tracking-tight">{event.title}</h1>
          <Link
            href={publicPath}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 shrink-0 rounded-full bg-ketchup px-5 text-white hover:bg-ketchup-deep",
            )}
          >
            <Eye className="size-4" />
            Wie Teilnehmende es sehen
          </Link>
        </div>
        <EventCover
          category={event.category}
          seed={event.id}
          className="aspect-[21/8] w-full rounded-2xl border border-border"
        />
        <SeatMeter remaining={event.seatsRemaining} capacity={event.capacity} />
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <ShareEvent title={event.title} path={publicPath} label="Link zur Anmeldung" />
          <a
            href={mapsHref(event.location)}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            Weg zeigen
          </a>
          <a
            href={`/api/v1/events/${event.id}/registrations/export`}
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            Liste als CSV
          </a>
          <Link
            href={`/dashboard/events/${event.id}/tuer`}
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            Namen für die Tür
          </Link>
          <Link
            href={`/dashboard/events/new?from=${event.id}`}
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            Nochmal anlegen
          </Link>
        </div>
      </div>

      <section className="grid gap-3">
        <h2 className="font-heading text-2xl">Teilnehmende</h2>
        <Participants
          eventId={event.id}
          capacity={event.capacity}
          question={event.guestQuestion}
          bookable={event.bookable}
          people={registrations}
          waitlist={waitlist}
        />
      </section>

      {editable ? (
        <section className="grid max-w-2xl gap-4">
          <h2 className="font-heading text-2xl">Angaben ändern</h2>
          <EventForm
            submitLabel="Änderungen speichern"
            endpoint={`/api/v1/events/${event.id}`}
            method="PATCH"
            initial={{
              title: event.title,
              description: event.description,
              location: event.location,
              category: event.category,
              startsAt: utcToWall(event.startsAt),
              endsAt: utcToWall(event.endsAt),
              closesAt: event.closesAt ? utcToWall(event.closesAt) : "",
              capacity: String(event.capacity),
              unlisted: event.unlisted,
              guestQuestion: event.guestQuestion ?? "",
              priceEuro: String(event.priceEuro),
              infoUrl: event.infoUrl ?? "",
            }}
          />
          <CancelEvent eventId={event.id} />
        </section>
      ) : (
        <p className="max-w-xl text-sm leading-6 text-muted-foreground">
          {event.status === "cancelled"
            ? "Abgesagte Veranstaltungen bleiben zur Nachvollziehbarkeit stehen und können nicht mehr geändert werden."
            : "Der Beginn liegt in der Vergangenheit. Die Liste bleibt lesbar, die Angaben sind eingefroren."}
        </p>
      )}
    </div>
  );
}
