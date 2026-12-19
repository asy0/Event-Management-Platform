import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { Calendar, CalendarPlus, Clock, ExternalLink, MapPin, Ticket, type LucideIcon } from "lucide-react";
import { CATEGORY_LABELS } from "@/domain/categories";
import { AppError } from "@/domain/errors";
import { priceLabel } from "@/domain/event";
import { formatLong, formatSpan } from "@/domain/time";
import { DateBadge, EventCover } from "@/components/event-cover";
import { EventBack } from "@/components/event-back";
import { GuestForm } from "@/components/guest-form";
import { LikeButton } from "@/components/like-button";
import { ShareEvent } from "@/components/share-event";
import { mapsHref } from "@/domain/place";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "cn";
import { getPublicEvent } from "@/services/event-service";

export const metadata = { title: "Veranstaltung" };
export const instant = false;

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-muted" />}>
      <EventDetail params={params} />
    </Suspense>
  );
}

async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  await io();
  const { id } = await params;
  let event;
  try {
    event = await getPublicEvent(id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }

  return (
    <article className="grid gap-8">
      <div className="relative overflow-hidden rounded-2xl border border-border">
        <EventCover
          category={event.category}
          seed={event.id}
          alt={event.title}
          className="aspect-[16/9] h-auto w-full sm:aspect-[21/8]"
        />
        <div className="absolute bottom-4 left-4">
          <DateBadge startsAt={event.startsAt} />
        </div>
      </div>
      <div className="grid items-start gap-10 lg:grid-cols-[1.3fr_0.8fr]">
      <div className="grid content-start gap-6">
        <div className="grid gap-3">
          <Suspense fallback={<span className="text-sm text-muted-foreground">Zurück zum Programm</span>}>
            <EventBack />
          </Suspense>
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-md bg-stone px-3 py-1 text-xs font-medium tracking-wide text-ketchup-deep uppercase">
              {CATEGORY_LABELS[event.category]}
            </span>
            <Link
              href={`/veranstalter/${event.organizerId}`}
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {event.organizerName}
            </Link>
          </p>
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">{event.title}</h1>
        <p className="max-w-2xl text-base leading-7 whitespace-pre-wrap">{event.description}</p>
        {event.unlisted ? (
          <p className="text-sm text-muted-foreground">Dieser Termin steht nicht im öffentlichen Programm.</p>
        ) : null}
        <div className="grid gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <Fact icon={Calendar} label="Wann">
            {formatSpan(event.startsAt, event.endsAt)}
            <span className="block text-sm text-muted-foreground">Uhrzeit Europe/Vienna</span>
          </Fact>
          <Fact icon={MapPin} label="Wo">
            {event.location}
          </Fact>
          <Fact icon={Ticket} label="Preis">
            {priceLabel(event.priceEuro)}
            {event.priceEuro > 0 ? (
              <span className="mt-1 block text-sm text-muted-foreground">
                Zahlung vor Ort oder über die Veranstalterseite, nicht über CatchUp.
              </span>
            ) : null}
          </Fact>
          {event.closesAt ? (
            <Fact icon={Clock} label="Anmeldung">
              bis {formatLong(event.closesAt)}
            </Fact>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LikeButton
            appearance="text"
            event={{
              id: event.id,
              title: event.title,
              location: event.location,
              category: event.category,
              startsAt: event.startsAt,
              endsAt: event.endsAt,
              organizerName: event.organizerName,
            }}
          />
          <a
            href={mapsHref(event.location)}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 rounded-full border-border bg-stone px-4 text-ketchup-deep hover:bg-stone",
            )}
          >
            <MapPin className="size-4" />
            Weg zeigen
          </a>
          {event.infoUrl ? (
            <a
              href={event.infoUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 rounded-full px-4")}
            >
              <ExternalLink className="size-4" />
              Seite von {event.organizerName}
            </a>
          ) : null}
          <ShareEvent title={event.title} path={`/events/${event.id}`} className="rounded-full" />
          <a
            href={`/api/v1/events/${event.id}/calendar`}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 rounded-full px-4")}
          >
            <CalendarPlus className="size-4" />
            Zum Kalender hinzufügen
          </a>
        </div>
      </div>
      <Card
        id="anmeldung"
        className="scroll-mt-24 gap-0 self-start overflow-hidden rounded-3xl border-0 bg-card py-0 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.18)] ring-1 ring-border lg:sticky lg:top-28"
      >
        <CardHeader className="gap-1 border-b border-border px-6 py-5">
          <CardTitle className="font-heading text-3xl tracking-tight">Anmeldung</CardTitle>
          <p className="text-sm text-muted-foreground">Name und E-Mail reichen.</p>
        </CardHeader>
        <CardContent className="px-6 py-5">
          <GuestForm
            eventId={event.id}
            capacity={event.capacity}
            seatsRemaining={event.seatsRemaining}
            bookable={event.bookable}
            closed={event.registrationClosed}
            title={event.title}
            location={event.location}
            startsAt={event.startsAt}
            question={event.guestQuestion}
            waitlistOpen={
              event.status === "published" &&
              event.seatsRemaining === 0 &&
              !event.bookable &&
              !event.registrationClosed
            }
          />
        </CardContent>
      </Card>
      </div>
    </article>
  );
}

function Fact({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-stone text-ketchup">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
        <div className="text-base leading-6">{children}</div>
      </div>
    </div>
  );
}
