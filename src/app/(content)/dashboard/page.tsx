import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { CalendarDays, ExternalLink, Ticket, Users } from "lucide-react";
import { CATEGORY_LABELS } from "@/domain/categories";
import type { PublicEvent } from "@/domain/event";
import { formatWhen } from "@/domain/time";
import { EventCover } from "@/components/event-cover";
import { SeatMeter } from "@/components/seat-meter";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { sql } from "@/lib/db";
import { currentOrganizer } from "@/lib/current";
import { listOwnEvents } from "@/services/event-service";
import { getOrganizerOverview } from "@/services/organizer-service";
import { cn } from "cn";

export const metadata = { title: "Arbeitsbereich" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-48 rounded-xl bg-muted" />}>
      <OwnEvents />
    </Suspense>
  );
}

async function OwnEvents() {
  await io();
  const organizer = await currentOrganizer();
  if (!organizer) redirect("/login");
  const events = await listOwnEvents(organizer.id);
  const overview = await getOrganizerOverview(organizer.id);
  const clock = await sql<{ now: string | Date }>("select now() as now");
  const now = new Date(clock[0].now).getTime();

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl tracking-tight">Arbeitsbereich</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Überblick, Listen und Profil.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/veranstalter/${organizer.id}`}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full px-4")}
          >
            <ExternalLink className="size-4" />
            Öffentliche Seite
          </Link>
          <Link
            href="/dashboard/profil"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full px-4")}
          >
            Profil bearbeiten
          </Link>
          <Link
            href="/dashboard/events/new"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 rounded-full bg-ketchup px-5 text-white hover:bg-ketchup-deep",
            )}
          >
            Neue Veranstaltung
          </Link>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          icon={CalendarDays}
          label="Kommende Termine"
          value={String(overview.upcomingCount)}
        />
        <Stat
          icon={Ticket}
          label="Belegte Plätze"
          value={
            overview.totalSeats === 0
              ? "—"
              : `${overview.bookedSeats} / ${overview.totalSeats}`
          }
        />
        <Stat
          icon={Users}
          label="Anmeldungen (7 Tage)"
          value={String(overview.recentSignups)}
        />
        <Stat
          icon={Ticket}
          label="Fast voll / ausgebucht"
          value={String(overview.almostFull)}
        />
      </section>

      {(overview.attention.length > 0 || overview.recent.length > 0) && (
        <section className="grid gap-4 lg:grid-cols-2">
          {overview.attention.length > 0 ? (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-lg font-semibold tracking-tight">Braucht Aufmerksamkeit</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Termine, die voll oder fast voll sind.
              </p>
              <ul className="mt-4 grid gap-3">
                {overview.attention.map((event) => (
                  <li key={event.id}>
                    <Link
                      href={`/dashboard/events/${event.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white/80 px-3 py-2.5 hover:bg-white"
                    >
                      <span className="truncate font-medium">{event.title}</span>
                      <span className="shrink-0 text-sm text-muted-foreground">
                        {event.seatsRemaining <= 0
                          ? "Ausgebucht"
                          : `${event.seatsRemaining} frei`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-5">
              <h2 className="text-lg font-semibold tracking-tight">Alles ruhig</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Kein kommender Termin steht unter Druck.
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold tracking-tight">Neue Anmeldungen</h2>
            <p className="mt-1 text-sm text-muted-foreground">Die letzten Einschreibungen über alle Termine.</p>
            {overview.recent.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Noch keine Anmeldungen.</p>
            ) : (
              <ul className="mt-4 grid gap-3">
                {overview.recent.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/dashboard/events/${item.eventId}`}
                      className="grid gap-0.5 rounded-xl bg-white/80 px-3 py-2.5 hover:bg-white"
                    >
                      <span className="font-medium">{item.guestName}</span>
                      <span className="truncate text-sm text-muted-foreground">{item.eventTitle}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-5 py-10">
          <p className="font-heading text-2xl">Noch nichts angelegt.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Der erste Termin erscheint danach im öffentlichen Programm, solange er in der Zukunft liegt.
          </p>
        </div>
      ) : (
        <div className="grid gap-10">
          <EventSection
            title="Kommend"
            events={events
              .filter(
                (event) =>
                  event.status === "published" && new Date(event.startsAt).getTime() > now,
              )
              .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())}
            mark="seats"
          />
          <EventSection
            title="Vorbei"
            events={events.filter(
              (event) =>
                event.status === "published" && new Date(event.startsAt).getTime() <= now,
            )}
            mark="finished"
          />
          <EventSection
            title="Abgesagt"
            events={events.filter((event) => event.status === "cancelled")}
            mark="cancelled"
          />
        </div>
      )}
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function EventSection({
  title,
  events,
  mark,
}: {
  title: string;
  events: PublicEvent[];
  mark: "seats" | "finished" | "cancelled";
}) {
  if (events.length === 0) return null;
  return (
    <section className="grid gap-3">
      <h2 className="text-sm tracking-wide text-muted-foreground uppercase">{title}</h2>
      <ol className="divide-y divide-border border-y border-border">
        {events.map((event) => {
          const when = formatWhen(event.startsAt, event.endsAt);
          return (
            <li key={event.id}>
              <Link
                href={`/dashboard/events/${event.id}`}
                className="grid gap-4 py-4 sm:grid-cols-[7.5rem_8rem_1fr_auto] sm:items-center"
              >
                <EventCover
                  category={event.category}
                  seed={event.id}
                  className="aspect-[16/10] w-full rounded-lg sm:w-[7.5rem]"
                />
                <div>
                  <p className="font-heading text-lg capitalize">{when.day}</p>
                  <p className="text-sm text-muted-foreground">{when.time}</p>
                </div>
                <div>
                  <p className="text-xs tracking-wide text-muted-foreground uppercase">
                    {CATEGORY_LABELS[event.category]}
                    {event.unlisted ? " · Nur mit Link" : ""}
                  </p>
                  <h3 className="font-heading text-2xl">{event.title}</h3>
                  <p className="text-sm text-muted-foreground">{event.location}</p>
                </div>
                {mark === "seats" ? (
                  <SeatMeter remaining={event.seatsRemaining} capacity={event.capacity} />
                ) : mark === "cancelled" ? (
                  <Badge variant="destructive">Abgesagt</Badge>
                ) : (
                  <Badge variant="outline">Vorbei</Badge>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
