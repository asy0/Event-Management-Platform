import Link from "next/link";
import { io } from "next/cache";
import {
  Banknote,
  Clock,
  Coffee,
  Footprints,
  GraduationCap,
  MapPin,
  Music,
  Palette,
  Shapes,
  Ticket,
  Users,
} from "lucide-react";
import { CATEGORIES, CATEGORY_LABELS, isCategory, type Category } from "@/domain/categories";
import { AppError } from "@/domain/errors";
import { priceLabel, type PublicEvent } from "@/domain/event";
import { seatsLabel } from "@/domain/registration";
import { formatWhen } from "@/domain/time";
import { CatalogSearch } from "@/components/catalog-search";
import { DateBadge, EventCover } from "@/components/event-cover";
import { LikeButton } from "@/components/like-button";
import type { SavedEvent } from "@/domain/likes";
import { sql } from "@/lib/db";
import { ensureDemo } from "@/lib/seed";
import { isUuid } from "@/domain/text";
import { listPublicEvents } from "@/services/event-service";
import { getPublicOrganizer } from "@/services/organizer-service";

export async function Catalog({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; price?: string; organizer?: string }>;
}) {
  await io();
  const params = await searchParams;
  await ensureDemo();

  const organizerId =
    typeof params.organizer === "string" && isUuid(params.organizer) ? params.organizer : "";
  let organizerName: string | null = null;
  if (organizerId) {
    try {
      organizerName = (await getPublicOrganizer(organizerId)).name;
    } catch (error) {
      if (!(error instanceof AppError && error.status === 404)) throw error;
    }
  }

  let events;
  try {
    events = await listPublicEvents({
      q: params.q,
      category: params.category,
      price: params.price,
      organizer: organizerId || undefined,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return <p role="alert">{error.message}</p>;
    }
    throw error;
  }

  const query = params.q ?? "";
  const category = params.category ?? "";
  const price = params.price === "free" || params.price === "paid" ? params.price : "";
  const clock = await sql<{ now: string | Date }>("select now() as now");
  const now = new Date(clock[0].now);
  const filtered = Boolean(query || category || price || organizerId);

  const catalogHref = (next: { category?: string; price?: string; organizer?: string }) => {
    const values = new URLSearchParams();
    if (query) values.set("q", query);
    const nextCategory = next.category ?? category;
    const nextPrice = next.price ?? price;
    const nextOrganizer = next.organizer ?? organizerId;
    if (nextCategory) values.set("category", nextCategory);
    if (nextPrice) values.set("price", nextPrice);
    if (nextOrganizer) values.set("organizer", nextOrganizer);
    const text = values.toString();
    return text ? `/?${text}` : "/";
  };

  const activeFilters: string[] = [];
  if (isCategory(category)) activeFilters.push(CATEGORY_LABELS[category]);
  if (price === "free") activeFilters.push("Kostenlos");
  if (price === "paid") activeFilters.push("Kostenpflichtig");
  if (organizerName) activeFilters.push(organizerName);
  if (query) activeFilters.push(`„${query}“`);

  return (
    <div className="grid gap-10">
      <div className="catalog-filters sticky top-[4.75rem] z-10 grid min-w-0 gap-2.5 bg-background py-2">
        <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <CatalogSearch
            key={query}
            initialQuery={query}
            price={price || undefined}
            organizer={organizerId || undefined}
          />
          <div className="flex min-w-0 max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:justify-end [&::-webkit-scrollbar]:hidden">
            <Chip
              href={catalogHref({ category: "" })}
              active={!category}
              icon={Shapes}
              tone="all"
            >
              Alles
            </Chip>
            {CATEGORIES.map((item) => (
              <Chip
                key={item}
                href={catalogHref({ category: category === item ? "" : item })}
                active={category === item}
                icon={CATEGORY_ICONS[item]}
                tone={item}
              >
                {CATEGORY_LABELS[item]}
              </Chip>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip
            href={catalogHref({ price: price === "free" ? "" : "free" })}
            active={price === "free"}
            icon={Ticket}
            tone="free"
          >
            Kostenlos
          </Chip>
          <Chip
            href={catalogHref({ price: price === "paid" ? "" : "paid" })}
            active={price === "paid"}
            icon={Banknote}
            tone="paid"
          >
            Kostenpflichtig
          </Chip>
        </div>
        {filtered ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-sm">
            <p className="text-muted-foreground">
              Aktiv:{" "}
              <span className="font-medium text-foreground">{activeFilters.join(" · ")}</span>
            </p>
            <Link
              href="/"
              scroll={false}
              className="font-medium text-ketchup-deep underline underline-offset-4"
            >
              Alles zurücksetzen
            </Link>
          </div>
        ) : null}
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-5 py-10">
          <p className="text-2xl font-semibold">Nichts in dieser Auswahl.</p>
          <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            {query && isCategory(category)
              ? `Keine Treffer für „${query}“ in ${CATEGORY_LABELS[category]}. Mit Suchen gilt wieder Alles.`
              : filtered
                ? "Der Filter trifft gerade keinen kommenden Termin."
                : "Sobald jemand eine Veranstaltung anlegt, steht sie hier."}
          </p>
          {filtered ? (
            <Link
              href="/"
              scroll={false}
              className="mt-4 inline-flex text-sm font-medium text-ketchup-deep underline underline-offset-4"
            >
              Alles anzeigen
            </Link>
          ) : null}
        </div>
      ) : (
        <EventSections events={events} now={now} />
      )}
      {events.length === 100 ? (
        <p className="text-sm text-muted-foreground">Gezeigt werden die nächsten 100 Veranstaltungen.</p>
      ) : null}
    </div>
  );
}

function EventSections({ events, now }: { events: PublicEvent[]; now: Date }) {
  const order: string[] = [];
  const groups = new Map<string, PublicEvent[]>();
  for (const event of events) {
    const key = sectionOf(event.startsAt, now);
    if (!groups.has(key)) {
      groups.set(key, []);
      order.push(key);
    }
    groups.get(key)!.push(event);
  }

  return (
    <div className="grid gap-10">
      {order.map((key) => {
        const group = groups.get(key) ?? [];
        return (
          <section key={key} className="grid gap-6">
            <h2 className="text-2xl font-semibold tracking-tight">{sectionTitle(key)}</h2>
            <ol className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {group.map((event) => (
                <li key={event.id}>
                  <EventCard event={event} />
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

function EventCard({ event }: { event: PublicEvent }) {
  const when = formatWhen(event.startsAt, event.endsAt);
  const pressure =
    event.seatsRemaining <= 0
      ? "Ausgebucht"
      : event.seatsRemaining / event.capacity <= 0.15
        ? "Fast ausgebucht"
        : null;

  const CategoryIcon = CATEGORY_ICONS[event.category];

  const saved: SavedEvent = {
    id: event.id,
    title: event.title,
    location: event.location,
    category: event.category,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    organizerName: event.organizerName,
  };

  return (
    <article className="group grid gap-3.5">
      <div className="relative">
        <Link href={`/events/${event.id}`} className="block">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100">
            <EventCover
              category={event.category}
              seed={event.id}
              className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]"
            />
            <span className="absolute top-3 left-3">
              <DateBadge startsAt={event.startsAt} />
            </span>
            {pressure ? (
              <span className="absolute top-3 right-3 rounded-md bg-ketchup-deep px-2.5 py-1 text-xs font-medium text-white">
                {pressure}
              </span>
            ) : null}
          </div>
        </Link>
        <LikeButton event={saved} className="absolute right-3 bottom-3" />
      </div>
      <div className="grid gap-2 pr-2">
        <Link href={`/events/${event.id}`} className="grid gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <CategoryIcon className="size-3.5" />
            {CATEGORY_LABELS[event.category]}
          </p>
          <h3 className="text-lg leading-snug font-semibold tracking-tight group-hover:underline">
            {event.title}
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-neutral-600">
            <Clock className="size-3.5 shrink-0" />
            {when.time}
          </p>
          <p className="flex items-start gap-1.5 text-sm text-neutral-600">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            <span className="line-clamp-2">{event.location}</span>
          </p>
        </Link>
        <p className="flex items-center justify-between gap-3 text-sm text-neutral-600">
          <Link
            href={`/veranstalter/${event.organizerId}`}
            className="truncate underline-offset-4 hover:text-foreground hover:underline"
          >
            {event.organizerName}
          </Link>
          <Link
            href={`/events/${event.id}`}
            className="inline-flex shrink-0 items-center gap-1"
          >
            <Users className="size-3.5" />
            {seatsLabel(event.seatsRemaining, event.capacity)}
          </Link>
        </p>
        <Link href={`/events/${event.id}`}>
          <p className="text-sm font-medium text-ketchup-deep">{priceLabel(event.priceEuro)}</p>
        </Link>
      </div>
    </article>
  );
}

const CATEGORY_ICONS = {
  workshop: Palette,
  seminar: GraduationCap,
  meetup: Coffee,
  kultur: Music,
  sport: Footprints,
  sonstiges: Shapes,
} satisfies Record<Category, typeof Palette>;

const CHIP_TONES = {
  all: {
    idle: "border-border bg-background text-ink hover:bg-stone",
    active: "border-transparent bg-ketchup text-white",
  },
  workshop: {
    idle: "border-[oklch(0.82_0.06_55)] bg-[oklch(0.96_0.03_55)] text-[oklch(0.42_0.11_50)] hover:bg-[oklch(0.93_0.05_55)]",
    active: "border-transparent bg-[oklch(0.55_0.13_50)] text-white",
  },
  seminar: {
    idle: "border-[oklch(0.82_0.04_250)] bg-[oklch(0.96_0.02_250)] text-[oklch(0.4_0.08_250)] hover:bg-[oklch(0.93_0.03_250)]",
    active: "border-transparent bg-[oklch(0.45_0.1_250)] text-white",
  },
  meetup: {
    idle: "border-[oklch(0.82_0.05_210)] bg-[oklch(0.96_0.025_210)] text-[oklch(0.4_0.09_210)] hover:bg-[oklch(0.93_0.04_210)]",
    active: "border-transparent bg-[oklch(0.48_0.1_210)] text-white",
  },
  kultur: {
    idle: "border-[oklch(0.82_0.06_350)] bg-[oklch(0.96_0.03_350)] text-[oklch(0.42_0.12_350)] hover:bg-[oklch(0.93_0.05_350)]",
    active: "border-transparent bg-[oklch(0.48_0.14_350)] text-white",
  },
  sport: {
    idle: "border-[oklch(0.82_0.05_155)] bg-[oklch(0.96_0.03_155)] text-[oklch(0.4_0.1_155)] hover:bg-[oklch(0.93_0.05_155)]",
    active: "border-transparent bg-[oklch(0.48_0.12_155)] text-white",
  },
  sonstiges: {
    idle: "border-border bg-background text-muted-foreground hover:bg-stone",
    active: "border-transparent bg-ink text-white",
  },
  free: {
    idle: "border-[oklch(0.82_0.05_175)] bg-[oklch(0.96_0.025_175)] text-[oklch(0.4_0.09_175)] hover:bg-[oklch(0.93_0.04_175)]",
    active: "border-transparent bg-[oklch(0.45_0.1_175)] text-white",
  },
  paid: {
    idle: "border-[oklch(0.82_0.05_75)] bg-[oklch(0.96_0.025_75)] text-[oklch(0.4_0.09_70)] hover:bg-[oklch(0.93_0.04_75)]",
    active: "border-transparent bg-[oklch(0.42_0.1_70)] text-white",
  },
} as const;

function Chip({
  href,
  active,
  icon: Icon,
  children,
  tone,
}: {
  href: string;
  active: boolean;
  icon: typeof Palette;
  children: string;
  tone: keyof typeof CHIP_TONES;
}) {
  const colors = CHIP_TONES[tone];
  return (
    <Link
      href={href}
      scroll={false}
      className={
        active
          ? `inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap ${colors.active}`
          : `inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-sm whitespace-nowrap ${colors.idle}`
      }
    >
      <Icon className="size-3.5" />
      {children}
    </Link>
  );
}

function sectionOf(iso: string, now: Date): string {
  const diff = Math.round((dayStamp(iso) - dayStamp(now.toISOString())) / 86_400_000);
  if (diff <= 0) return "heute";
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Vienna",
    weekday: "short",
  }).format(new Date(iso));
  if (diff <= 3 && (weekday === "Fri" || weekday === "Sat" || weekday === "Sun")) {
    return "wochenende";
  }
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Vienna",
    year: "numeric",
    month: "2-digit",
  }).format(new Date(iso));
}

function sectionTitle(key: string): string {
  if (key === "heute") return "Heute";
  if (key === "wochenende") return "Dieses Wochenende";
  const [year, month] = key.split("-").map(Number);
  if (!year || !month) return key;
  return new Intl.DateTimeFormat("de-AT", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function dayStamp(iso: string): number {
  const key = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Vienna",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}
