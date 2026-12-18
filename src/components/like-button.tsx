"use client";

import { Heart } from "lucide-react";
import { toggleLike, type SavedEvent } from "@/domain/likes";
import { useLikes, writeLikes } from "@/components/likes-store";
import { cn } from "cn";

export function LikeButton({
  event,
  appearance = "icon",
  className,
}: {
  event: SavedEvent;
  appearance?: "icon" | "text";
  className?: string;
}) {
  const likes = useLikes();
  const on = likes.some((item) => item.id === event.id);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Nicht mehr merken" : "Merken"}
      onClick={(click) => {
        click.preventDefault();
        click.stopPropagation();
        writeLikes(toggleLike(likes, event));
      }}
      className={cn(
        appearance === "icon"
          ? "like-heart inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-sm backdrop-blur focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none"
          : "inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none",
        className,
      )}
    >
      <Heart
        className={cn("size-5", on && "fill-ketchup text-ketchup")}
      />
      {appearance === "text" ? (on ? "Gemerkt" : "Merken") : null}
    </button>
  );
}
