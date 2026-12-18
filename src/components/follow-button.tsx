"use client";

import Link from "next/link";
import { Bell, BellOff } from "lucide-react";
import { toggleFollow } from "@/domain/follows";
import { useFollows, writeFollows } from "@/components/follows-store";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export function FollowButton({
  organizer,
  eventIds = [],
  loggedIn,
  className,
}: {
  organizer: { id: string; name: string };
  eventIds?: string[];
  loggedIn: boolean;
  className?: string;
}) {
  const follows = useFollows();
  const on = follows.some((item) => item.id === organizer.id);

  if (!loggedIn) {
    return (
      <Link
        href="/login"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-11 rounded-full bg-ketchup px-4 text-white hover:bg-ketchup-deep",
          className,
        )}
      >
        <Bell className="size-4" />
        Anmelden zum Folgen
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => writeFollows(toggleFollow(follows, organizer, eventIds))}
      className={cn(
        buttonVariants({ variant: on ? "outline" : "default", size: "lg" }),
        on
          ? "h-11 rounded-full px-4"
          : "h-11 rounded-full bg-ketchup px-4 text-white hover:bg-ketchup-deep",
        className,
      )}
    >
      {on ? <BellOff className="size-4" /> : <Bell className="size-4" />}
      {on ? "Nicht mehr folgen" : "Veranstalter folgen"}
    </button>
  );
}
