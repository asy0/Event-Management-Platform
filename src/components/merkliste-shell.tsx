"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock, ListFilter, MapPin, Users, X } from "lucide-react";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/domain/categories";
import { eventsCalendar } from "@/domain/export";
import {
  groupSaved,
  listSavedDays,
  listSavedMonths,
  savedDayKey,
  savedDayLabel,
  savedMonthKey,
  savedMonthLabel,
  toggleLike,
  type SavedEvent,
} from "@/domain/likes";
import type { PublicEvent } from "@/domain/event";
import { seatsLabel } from "@/domain/registration";
import { formatWhen } from "@/domain/time";
import { DateBadge, EventCover } from "@/components/event-cover";
import { LikeButton } from "@/components/like-button";
import { useLikes, writeLikes } from "@/components/likes-store";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

type SeatFilter = "all" | "open";

export function MerklisteShell({ loggedIn }: { loggedIn: boolean }) {
  const likes = useLikes();
  const [live, setLive] = useState<PublicEvent[] | null>(null);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<string>("all");
  const [day, setDay] = useState<string>("all");
  const [category, setCategory] = useState<Category | "all">("all");
  const [seatFilter, setSeatFilter] = useState<SeatFilter>("all");

  useEffect(() => {
    if (likes.length === 0) return;
    let cancel = false;
    fetch("/api/v1/events")
      .then((response) => response.json())
      .then((data) => {
        const body = data as { events?: PublicEvent[] };
        if (!cancel && Array.isArray(body.events)) setLive(body.events);
      })
      .catch(() => {
        if (!cancel) setLive([]);
      });
    return () => {
      cancel = true;
    };
  }, [likes.length]);

  const months = useMemo(() => listSavedMonths(likes), [likes]);
  const days = useMemo(() => listSavedDays(likes, month), [likes, month]);
  const categoriesInList = useMemo(() => {
    const present = new Set(likes.map((item) => item.category));
    return CATEGORIES.filter((item) => present.has(item));
  }, [likes]);

  const filtered = useMemo(() => {
    return likes
      .filter((item) => (month === "all" ? true : savedMonthKey(item.startsAt) === month))
      .filter((item) => (day === "all" ? true : savedDayKey(item.startsAt) === day))
      .filter((item) => (category === "all" ? true : item.category === category))
      .slice()
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  }, [likes, month, day, category]);

  const byId = new Map((live ?? []).map((event) => [event.id, event]));
  const groups = groupSaved(filtered, live ? byId : null);
  const pending = live === null;
  const showGrouped = seatFilter === "all";
  const activeCount =
    (month !== "all" ? 1 : 0) +
    (day !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (seatFilter === "open" ? 1 : 0);

  function downloadCalendar() {
    const events = groups.open.map((item) => ({
      id: item.id,
      title: item.title,
      description: `${item.organizerName} · CatchUp Merkliste`,
      location: item.location,
      startsAt: item.startsAt,
      endsAt: item.endsAt,
    }));
    if (events.length === 0) return;
    const blob = new Blob([eventsCalendar(events)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "catchup-merkliste.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  function resetFilters() {
    setMonth("all");
    setDay("all");
    setCategory("all");
    setSeatFilter("all");
  }

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid max-w-xl gap-3">
          <p className="text-sm tracking-wide text-muted-foreground">Für später</p>
          <h1 className="text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">Merkliste</h1>
          <p className="text-base leading-7 text-muted-foreground">
            Termine, die dich interessieren.
          </p>
          {!loggedIn ? (
            <p className="text-sm leading-6 text-muted-foreground">
              <Link href="/login" className="underline underline-offset-4 hover:text-foreground">
                Anmelden
              </Link>{" "}
              für Filter und Kalender-Export.
            </p>
          ) : null}
        </div>
        {loggedIn && likes.length > 0 ? (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            className={cn(
              "inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition",
              open
                ? "bg-ink text-white"
                : "border border-border bg-card text-ink hover:bg-stone",
            )}
          >
            {open ? <X className="size-4" /> : <ListFilter className="size-4" />}
            {open ? "Schließen" : "Filtern"}
            {!open && activeCount > 0 ? (
              <span className="rounded-full bg-ketchup px-1.5 py-0.5 text-[0.7rem] text-white">
                {activeCount}
              </span>
            ) : null}
          </button>
        ) : null}
      </header>

      {loggedIn && open && likes.length > 0 ? (
        <div className="merkliste-filters mb-6 grid gap-5 bg-background py-1 pb-2 text-ink">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSeatFilter((value) => (value === "open" ? "all" : "open"))}
              className={cn(
                "h-9 rounded-full px-3.5 text-sm transition",
                seatFilter === "open"
                  ? "bg-ink text-white"
                  : "border border-border bg-card text-ink hover:border-ink/30 hover:bg-stone",
              )}
            >
              Nur noch frei
            </button>
            <button
              type="button"
              disabled={groups.open.length === 0 || pending}
              onClick={downloadCalendar}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-sm text-ink transition hover:border-ink/30 hover:bg-stone disabled:opacity-40"
            >
              <CalendarDays className="size-3.5" />
              Kalender
            </button>
            {activeCount > 0 ? (
              <button
                type="button"
                onClick={resetFilters}
                className="h-9 rounded-full px-3.5 text-sm text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
              >
                Zurücksetzen
              </button>
            ) : null}
          </div>

          <div
            className={cn(
              "grid gap-5",
              categoriesInList.length > 1 && "sm:grid-cols-2 sm:gap-8",
            )}
          >
            <div className="grid gap-2">
              <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Monat
              </p>
              <div className="flex flex-wrap gap-2">
                <MerkChip
                  tone="month"
                  active={month === "all"}
                  onClick={() => {
                    setMonth("all");
                    setDay("all");
                  }}
                  label="Alle"
                />
                {months.map((key) => (
                  <MerkChip
                    key={key}
                    tone="month"
                    active={month === key}
                    onClick={() => {
                      setMonth(key);
                      setDay("all");
                    }}
                    label={savedMonthLabel(key)}
                  />
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Tag
              </p>
              <div className="flex flex-wrap gap-2">
                <MerkChip
                  tone="month"
                  active={day === "all"}
                  onClick={() => setDay("all")}
                  label="Alle"
                />
                {days.map((key) => (
                  <MerkChip
                    key={key}
                    tone="month"
                    active={day === key}
                    onClick={() => setDay(key)}
                    label={savedDayLabel(key)}
                  />
                ))}
              </div>
            </div>

            {categoriesInList.length > 1 ? (
              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Kategorie
                </p>
                <div className="flex flex-wrap gap-2">
                  <MerkChip
                    tone="all"
                    active={category === "all"}
                    onClick={() => setCategory("all")}
                    label="Alle"
                  />
                  {categoriesInList.map((key) => (
                    <MerkChip
                      key={key}
                      tone={key}
                      active={category === key}
                      onClick={() => setCategory(key)}
                      label={CATEGORY_LABELS[key]}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <p className="text-sm text-muted-foreground">
            {filtered.length === 0
              ? "Kein gemerkter Termin passt zu diesem Filter."
              : `${filtered.length} ${filtered.length === 1 ? "Termin" : "Termine"}${
                  month !== "all" ? ` in ${savedMonthLabel(month)}` : ""
                }${day !== "all" ? ` · ${savedDayLabel(day)}` : ""}${
                  category !== "all" ? ` · ${CATEGORY_LABELS[category]}` : ""
                }.`}
          </p>
        </div>
      ) : null}

      {likes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-14">
          <p className="text-3xl font-semibold tracking-tight">Noch nichts gemerkt.</p>
          <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">
            Das Herz bei einem Termin legt ihn hier ab. Später kannst du ihn genauer anschauen,
            dich einschreiben oder ihn wieder rausnehmen.
          </p>
          <Link href="/#programm" className={cn(buttonVariants({ size: "lg" }), "mt-6 h-10 px-4")}>
            Zum Programm
          </Link>
        </div>
      ) : showGrouped ? (
        <div className="grid gap-14">
          <SavedSection
            title="Noch frei"
            hint="Hier sind noch Plätze frei. Du kannst dich einschreiben."
            items={groups.open}
            byId={byId}
            pending={pending}
            showHeading={!pending && (groups.full.length > 0 || groups.gone.length > 0)}
            onRemove={(saved) => writeLikes(toggleLike(likes, saved))}
          />
          <SavedSection
            title="Ausgebucht"
            hint="Voll. Auf der Terminseite kannst du dich auf die Warteliste setzen."
            items={groups.full}
            byId={byId}
            pending={false}
            showHeading
            onRemove={(saved) => writeLikes(toggleLike(likes, saved))}
          />
          <SavedSection
            title="Nicht mehr im Programm"
            hint="Der Termin ist vorbei oder abgesagt."
            items={groups.gone}
            byId={byId}
            pending={false}
            showHeading
            onRemove={(saved) => writeLikes(toggleLike(likes, saved))}
          />
        </div>
      ) : (
        <SavedSection
          title="Noch frei"
          hint="Nur Termine mit freien Plätzen."
          items={groups.open}
          byId={byId}
          pending={pending}
          showHeading={false}
          onRemove={(saved) => writeLikes(toggleLike(likes, saved))}
        />
      )}
    </div>
  );
}

type MerkTone = "month" | "all" | Category;

const MERK_TONES: Record<MerkTone, { idle: string; active: string }> = {
  month: {
    idle: "border-border bg-background text-ink hover:bg-stone",
    active:
      "border-[oklch(0.78_0.03_250)] bg-[oklch(0.9_0.025_250)] text-[oklch(0.32_0.04_250)]",
  },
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
};

function MerkChip({
  active,
  onClick,
  label,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  tone: MerkTone;
}) {
  const colors = MERK_TONES[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-9 rounded-full border px-3.5 text-sm transition",
        active ? colors.active : colors.idle,
      )}
    >
      {label}
    </button>
  );
}

function SavedSection({
  title,
  hint,
  items,
  byId,
  pending,
  showHeading,
  onRemove,
}: {
  title: string;
  hint: string;
  items: SavedEvent[];
  byId: Map<string, PublicEvent>;
  pending: boolean;
  showHeading: boolean;
  onRemove: (saved: SavedEvent) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section className="grid gap-5">
      {showHeading ? (
        <div className="grid gap-1">
          <h2 className="flex flex-wrap items-center gap-3 text-3xl font-semibold tracking-tight">
            {title}
            <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-stone px-2.5 text-base font-semibold tabular-nums text-ink">
              {items.length}
            </span>
          </h2>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">{hint}</p>
        </div>
      ) : null}
      <ol className="grid gap-4">
        {items.map((saved) => (
          <SavedRow
            key={saved.id}
            saved={saved}
            live={byId.get(saved.id)}
            pending={pending}
            onRemove={() => onRemove(saved)}
          />
        ))}
      </ol>
    </section>
  );
}

function SavedRow({
  saved,
  live,
  pending,
  onRemove,
}: {
  saved: SavedEvent;
  live: PublicEvent | undefined;
  pending: boolean;
  onRemove: () => void;
}) {
  const when = formatWhen(saved.startsAt, saved.endsAt);
  const gone = !pending && !live;
  const detailHref = `/events/${saved.id}?from=merkliste`;
  const signupHref = `/events/${saved.id}?from=merkliste#anmeldung`;

  return (
    <li className="saved-row grid gap-4 rounded-2xl border border-border bg-card p-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:p-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-100">
        {gone ? (
          <EventCover category={saved.category} seed={saved.id} alt="" className="absolute inset-0" />
        ) : (
          <Link href={detailHref} className="absolute inset-0 block" aria-label={saved.title}>
            <EventCover
              category={saved.category}
              seed={saved.id}
              alt=""
              className="absolute inset-0"
            />
          </Link>
        )}
        <span className="pointer-events-none absolute top-3 left-3">
          <DateBadge startsAt={saved.startsAt} />
        </span>
        <LikeButton event={saved} className="absolute right-3 bottom-3" />
      </div>
      <div className="grid content-between gap-4">
        <div className="grid gap-2">
          <p className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <span>{CATEGORY_LABELS[saved.category]}</span>
            {!pending && live && !live.bookable ? (
              <span className="rounded-md bg-ketchup px-2 py-0.5 text-[0.7rem] font-medium tracking-normal text-white normal-case">
                Ausgebucht
              </span>
            ) : null}
          </p>
          {gone ? (
            <h2 className="text-xl leading-snug font-semibold tracking-tight">{saved.title}</h2>
          ) : (
            <h2 className="text-xl leading-snug font-semibold tracking-tight">
              <Link href={detailHref} className="saved-title hover:underline">
                {saved.title}
              </Link>
            </h2>
          )}
          <p className="flex items-center gap-1.5 text-sm text-neutral-600">
            <Clock className="size-3.5 shrink-0" />
            {when.day}, {when.time}
          </p>
          <p className="flex items-start gap-1.5 text-sm text-neutral-600">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            <span>{saved.location}</span>
          </p>
          <p className="text-sm text-neutral-600">{saved.organizerName}</p>
          <p className="flex items-center gap-1.5 text-sm text-neutral-600">
            <Users className="size-3.5 shrink-0" />
            {gone
              ? "Nicht mehr im Programm"
              : live
                ? seatsLabel(live.seatsRemaining, live.capacity)
                : "Plätze werden geladen"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {live?.bookable ? (
            <Link href={signupHref} className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
              Einschreiben
            </Link>
          ) : null}
          <button
            type="button"
            onClick={onRemove}
            className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "saved-remove h-10 px-4")}
          >
            Entfernen
          </button>
        </div>
      </div>
    </li>
  );
}
