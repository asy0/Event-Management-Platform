"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bell, ChevronDown } from "lucide-react";
import { markAllFollowsSeen, type FollowedOrganizer } from "@/domain/follows";
import type { PublicEvent } from "@/domain/event";
import { formatWhen } from "@/domain/time";
import { useFollows, writeFollows } from "@/components/follows-store";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export function FollowsPanel() {
  const follows = useFollows();
  const [events, setEvents] = useState<PublicEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [freshIds, setFreshIds] = useState<Record<string, string[]>>({});
  const [openToggle, setOpenToggle] = useState<{ key: string; map: Record<string, boolean> }>({
    key: "",
    map: {},
  });
  const followKey = follows.map((item) => item.id).join(",");
  const collapsible = follows.length > 1;
  const openMap = openToggle.key === followKey ? openToggle.map : {};

  useEffect(() => {
    if (!followKey) return;
    let cancelled = false;
    const snapshot = follows;
    const params = new URLSearchParams();
    for (const item of snapshot) params.append("organizer", item.id);
    fetch(`/api/v1/events?${params.toString()}`)
      .then(async (response) => {
        const body = (await response.json()) as {
          events?: PublicEvent[];
          error?: { message: string };
        };
        if (!response.ok) {
          throw new Error(body.error?.message ?? "Die Termine konnten nicht geladen werden.");
        }
        return body.events ?? [];
      })
      .then((list) => {
        if (cancelled) return;
        const byOrganizer = new Map<string, string[]>();
        for (const event of list) {
          const ids = byOrganizer.get(event.organizerId) ?? [];
          ids.push(event.id);
          byOrganizer.set(event.organizerId, ids);
        }
        const nextFresh: Record<string, string[]> = {};
        for (const follow of snapshot) {
          const live = byOrganizer.get(follow.id) ?? [];
          const known = new Set(follow.knownEventIds);
          const neu = live.filter((id) => !known.has(id));
          if (neu.length > 0) nextFresh[follow.id] = neu;
        }
        setFreshIds(nextFresh);
        setEvents(list);
        setError(null);
        const marked = markAllFollowsSeen(snapshot, byOrganizer);
        if (!sameFollows(snapshot, marked)) writeFollows(marked);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Die Termine konnten nicht geladen werden.");
        setEvents([]);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [followKey]);

  const grouped = useMemo(() => {
    const map = new Map<string, PublicEvent[]>();
    for (const event of events ?? []) {
      const list = map.get(event.organizerId) ?? [];
      list.push(event);
      map.set(event.organizerId, list);
    }
    return map;
  }, [events]);

  if (follows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-5 py-10">
        <p className="text-2xl font-semibold">Noch niemandem gefolgt.</p>
        <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          Auf einer Veranstalterseite auf „Veranstalter folgen“ tippen. Neue Termine siehst du dann
          hier.
        </p>
        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-5 h-11 rounded-full px-5")}>
          Zum Programm
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      <p className="text-sm text-muted-foreground">
        {follows.length} {follows.length === 1 ? "Veranstalter" : "Veranstalter"} auf deinem Konto.
      </p>
      {error ? (
        <p role="alert" className="rounded-2xl bg-[oklch(0.96_0.04_25)] px-4 py-3 text-sm text-[oklch(0.48_0.16_25)]">
          {error}
        </p>
      ) : null}
      {events === null ? (
        <div className="grid gap-5" aria-hidden="true">
          <div className="h-40 rounded-2xl bg-muted" />
          <div className="h-40 rounded-2xl bg-muted" />
        </div>
      ) : (
        <ul className="grid gap-7">
          {follows.map((follow, index) => {
            const list = grouped.get(follow.id) ?? [];
            const neu = freshIds[follow.id] ?? [];
            const initial = follow.name.trim().slice(0, 1).toLocaleUpperCase("de-AT") || "?";
            const open =
              !collapsible || (follow.id in openMap ? openMap[follow.id] : index === 0);

            function toggleOpen() {
              setOpenToggle({
                key: followKey,
                map: { ...openMap, [follow.id]: !open },
              });
            }

            return (
              <li key={follow.id} className="grid gap-4 border-b border-border pb-7 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ketchup text-base font-semibold text-white"
                    >
                      {initial}
                    </span>
                    <div className="min-w-0">
                      {collapsible ? (
                        <button
                          type="button"
                          onClick={toggleOpen}
                          aria-expanded={open}
                          aria-controls={`folgt-${follow.id}`}
                          className="inline-flex items-center gap-2 text-left text-xl font-semibold tracking-tight text-ink"
                        >
                          {follow.name}
                          <ChevronDown
                            className={cn(
                              "size-5 shrink-0 text-muted-foreground transition",
                              open && "rotate-180",
                            )}
                          />
                        </button>
                      ) : (
                        <Link
                          href={`/veranstalter/${follow.id}`}
                          className="text-xl font-semibold tracking-tight text-ink underline-offset-4 hover:underline"
                        >
                          {follow.name}
                        </Link>
                      )}
                      <p className="mt-1 text-sm text-muted-foreground">
                        {list.length === 0
                          ? "Gerade kein öffentlicher Termin"
                          : `${list.length} kommende ${list.length === 1 ? "Termin" : "Termine"}`}
                        {neu.length > 0 ? (
                          <span className="ml-2 inline-flex rounded-full bg-ketchup px-2 py-0.5 text-xs font-medium text-white">
                            {neu.length} neu
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/?organizer=${follow.id}`}
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "h-10 rounded-full px-4 text-ketchup-deep hover:bg-transparent hover:underline",
                      )}
                    >
                      Im Programm filtern
                    </Link>
                    <Link
                      href={`/veranstalter/${follow.id}`}
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "h-10 rounded-full px-4 hover:bg-transparent hover:underline",
                      )}
                    >
                      <Bell className="size-4" />
                      Seite
                    </Link>
                  </div>
                </div>
                {open ? (
                  list.length > 0 ? (
                    <ul id={`folgt-${follow.id}`} className="grid gap-2 pl-14">
                      {list.slice(0, 5).map((event) => {
                        const when = formatWhen(event.startsAt, event.endsAt);
                        const isNew = neu.includes(event.id);
                        return (
                          <li key={event.id}>
                            <Link
                              href={`/events/${event.id}`}
                              className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-1.5"
                            >
                              <span className="min-w-0">
                                <span className="font-medium text-ink group-hover:underline">
                                  {event.title}
                                </span>
                                <span className="mt-0.5 block text-sm text-muted-foreground">
                                  {when.day} · {when.time}
                                </span>
                              </span>
                              {isNew ? (
                                <span className="rounded-full bg-ketchup px-2.5 py-0.5 text-xs font-medium text-white">
                                  Neu
                                </span>
                              ) : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p id={`folgt-${follow.id}`} className="pl-14 text-sm text-muted-foreground">
                      Sobald etwas Neues kommt, steht es hier.
                    </p>
                  )
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function sameFollows(a: readonly FollowedOrganizer[], b: readonly FollowedOrganizer[]): boolean {
  if (a.length !== b.length) return false;
  for (let index = 0; index < a.length; index += 1) {
    const left = a[index];
    const right = b[index];
    if (left.id !== right.id) return false;
    if (left.knownEventIds.join(",") !== right.knownEventIds.join(",")) return false;
  }
  return true;
}
