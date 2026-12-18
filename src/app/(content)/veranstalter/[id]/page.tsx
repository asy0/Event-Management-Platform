import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { ExternalLink, MapPin } from "lucide-react";
import { CATEGORY_LABELS } from "@/domain/categories";
import { AppError } from "@/domain/errors";
import { priceLabel, type PublicEvent } from "@/domain/event";
import { formatWhen } from "@/domain/time";
import { DateBadge, EventCover } from "@/components/event-cover";
import { FollowButton } from "@/components/follow-button";
import { OrganizerAvatar } from "@/components/organizer-avatar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { currentOrganizer } from "@/lib/current";
import {
  getPublicOrganizer,
  listPublicOrganizerEvents,
} from "@/services/organizer-service";

export const metadata = { title: "Veranstalter" };

export default function OrganizerPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-muted" />}>
      <OrganizerProfile params={params} />
    </Suspense>
  );
}

async function OrganizerProfile({ params }: { params: Promise<{ id: string }> }) {
  await io();
  const { id } = await params;
  let organizer;
  let events: PublicEvent[];
  try {
    organizer = await getPublicOrganizer(id);
    events = await listPublicOrganizerEvents(id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
  const viewer = await currentOrganizer();
  const ownPage = viewer?.id === organizer.id;

  return (
    <div className="grid gap-10">
      <section className="relative grid gap-4 rounded-xl border border-border bg-card px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-center gap-3">
          <OrganizerAvatar avatar={organizer.avatar} name={organizer.name} size="lg" />
          <p className="text-sm font-medium tracking-[0.18em] text-ketchup uppercase">
            Veranstalter
          </p>
        </div>
        <h1 className="max-w-3xl text-[2.4rem] leading-[0.92] font-semibold tracking-[-0.04em] sm:text-5xl">
          {organizer.name}
        </h1>
        {organizer.bio ? (
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">{organizer.bio}</p>
        ) : (
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            Kommende Termine von {organizer.name} auf CatchUp.
          </p>
        )}
        <div className="flex flex-wrap gap-3 pt-1">
          {ownPage ? (
            <Link
              href="/dashboard/profil"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-md border-border bg-background px-4",
              )}
            >
              Profil bearbeiten
            </Link>
          ) : (
            <FollowButton
              loggedIn={Boolean(viewer)}
              organizer={{ id: organizer.id, name: organizer.name }}
              eventIds={events.map((event) => event.id)}
            />
          )}
          <Link
            href={`/?organizer=${organizer.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-md border-border bg-background px-4",
            )}
          >
            Im Programm filtern
          </Link>
          {organizer.websiteUrl ? (
            <a
              href={organizer.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-md border-border bg-background px-4",
              )}
            >
              <ExternalLink className="size-4" />
              Homepage
            </a>
          ) : null}
        </div>
      </section>

      <section className="grid gap-5">
        <div>
          <h2 className="font-heading text-3xl tracking-tight">Kommende Termine</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {events.length === 0
              ? "Gerade steht kein öffentlicher Termin an."
              : `${events.length} ${events.length === 1 ? "Termin" : "Termine"} im Programm.`}
          </p>
        </div>
        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-5 py-10">
            <p className="text-lg font-medium">Noch nichts Öffentliches in der Pipeline.</p>
          </div>
        ) : (
          <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <li key={event.id}>
                <OrganizerEventCard event={event} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function OrganizerEventCard({ event }: { event: PublicEvent }) {
  const when = formatWhen(event.startsAt, event.endsAt);
  return (
    <article className="grid gap-3.5">
      <Link href={`/events/${event.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100">
          <EventCover
            category={event.category}
            seed={event.id}
            className="absolute inset-0"
          />
          <span className="absolute top-3 left-3">
            <DateBadge startsAt={event.startsAt} />
          </span>
        </div>
      </Link>
      <Link href={`/events/${event.id}`} className="grid gap-2 pr-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {CATEGORY_LABELS[event.category]}
        </p>
        <h3 className="text-lg leading-snug font-semibold tracking-tight hover:underline">
          {event.title}
        </h3>
        <p className="text-sm text-neutral-600">{when.time}</p>
        <p className="flex items-start gap-1.5 text-sm text-neutral-600">
          <MapPin className="mt-0.5 size-3.5 shrink-0" />
          <span className="line-clamp-2">{event.location}</span>
        </p>
        <p className="text-sm font-medium text-ketchup-deep">{priceLabel(event.priceEuro)}</p>
      </Link>
    </article>
  );
}
