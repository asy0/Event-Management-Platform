import { Suspense } from "react";
import { io } from "next/cache";
import { EventForm, type EventFormValues } from "@/components/event-form";
import { AppError } from "@/domain/errors";
import { isUuid } from "@/domain/text";
import { currentOrganizer } from "@/lib/current";
import { getOwnEvent } from "@/services/event-service";

export const metadata = { title: "Neue Veranstaltung" };

const empty: EventFormValues = {
  title: "",
  description: "",
  location: "",
  category: "workshop",
  startsAt: "",
  endsAt: "",
  closesAt: "",
  capacity: "20",
  unlisted: false,
  guestQuestion: "",
  priceEuro: "0",
  infoUrl: "",
};

export default function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-muted" />}>
      <NewEvent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewEvent({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  await io();
  const params = await searchParams;
  const organizer = await currentOrganizer();
  let initial = empty;
  let copied: string | null = null;
  if (organizer && params.from && isUuid(params.from)) {
    try {
      const event = await getOwnEvent(organizer.id, params.from);
      initial = {
        title: event.title,
        description: event.description,
        location: event.location,
        category: event.category,
        startsAt: "",
        endsAt: "",
        closesAt: "",
        capacity: String(event.capacity),
        unlisted: event.unlisted,
        guestQuestion: event.guestQuestion ?? "",
        priceEuro: String(event.priceEuro),
        infoUrl: event.infoUrl ?? "",
      };
      copied = event.title;
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
    }
  }

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="grid gap-2">
        <h1 className="font-heading text-4xl tracking-tight">Neue Veranstaltung</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          {copied
            ? `Angaben aus „${copied}“ sind übernommen. Beginn und Ende setzt du neu.`
            : "Sie steht danach im Programm, außer du wählst Nur mit Link. Absagen geht, Löschen nicht."}
        </p>
      </div>
      <EventForm
        submitLabel="Veröffentlichen"
        endpoint="/api/v1/events"
        method="POST"
        initial={initial}
      />
    </div>
  );
}
