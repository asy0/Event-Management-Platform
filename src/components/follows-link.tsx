"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { newEventCount } from "@/domain/follows";
import type { PublicEvent } from "@/domain/event";
import { useFollows } from "@/components/follows-store";
import { cn } from "cn";

export function FollowsLink() {
  const follows = useFollows();
  const path = usePathname();
  const here = path === "/folgt";
  const followKey = follows.map((item) => item.id).join(",");
  const [fresh, setFresh] = useState(0);

  useEffect(() => {
    if (!followKey) return;
    let cancelled = false;
    const snapshot = follows;
    const params = new URLSearchParams();
    for (const item of snapshot) params.append("organizer", item.id);
    fetch(`/api/v1/events?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;
        const body = data as { events?: PublicEvent[] };
        const byOrganizer = new Map<string, string[]>();
        for (const event of body.events ?? []) {
          const list = byOrganizer.get(event.organizerId) ?? [];
          list.push(event.id);
          byOrganizer.set(event.organizerId, list);
        }
        let total = 0;
        for (const follow of snapshot) {
          total += newEventCount(follow, byOrganizer.get(follow.id) ?? []);
        }
        setFresh(total);
      })
      .catch(() => {
        if (!cancelled) setFresh(0);
      });
    return () => {
      cancelled = true;
    };
    // snapshot is tied to followKey membership + known ids refresh via follows reference.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [followKey]);

  const badge = followKey ? fresh : 0;

  return (
    <Link
      href="/folgt"
      className={cn(
        "inline-flex items-center gap-2 text-base hover:text-foreground",
        here ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      <Bell className={cn("size-5", follows.length > 0 && "text-ketchup")} />
      Folgen
      {badge > 0 ? (
        <span className="rounded-md bg-ketchup px-1.5 text-xs font-medium text-white">
          {badge}
        </span>
      ) : follows.length > 0 ? (
        <span className="rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground">
          {follows.length}
        </span>
      ) : null}
    </Link>
  );
}
