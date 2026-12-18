"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CatalogSearch({
  initialQuery,
  price,
  organizer,
}: {
  initialQuery: string;
  price?: string;
  organizer?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function hrefFor(nextQuery: string) {
    const params = new URLSearchParams();
    const trimmed = nextQuery.trim();
    if (trimmed) params.set("q", trimmed);
    if (price === "free" || price === "paid") params.set("price", price);
    if (organizer) params.set("organizer", organizer);
    const text = params.toString();
    return text ? `/?${text}` : "/";
  }

  function go(nextQuery: string) {
    router.push(hrefFor(nextQuery), { scroll: false });
  }

  function clear() {
    setQuery("");
    go("");
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    go(query);
  }

  return (
    <form onSubmit={onSubmit} className="relative min-w-0 w-full sm:max-w-md sm:flex-1 lg:max-w-lg">
      <label className="sr-only" htmlFor="katalog-suche">
        Suche
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        id="katalog-suche"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        maxLength={80}
        placeholder="Titel, Ort oder Veranstalter"
        className={`h-11 w-full rounded-full border border-border bg-background pl-10 text-sm shadow-none ${
          query ? "pr-28" : "pr-24"
        }`}
      />
      {query ? (
        <button
          type="button"
          onClick={clear}
          aria-label="Suche löschen"
          className="absolute top-1/2 right-[5.35rem] flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      ) : null}
      <Button
        type="submit"
        className="absolute top-1 right-1 h-9 rounded-full bg-ink px-4 text-white hover:bg-ink/90"
      >
        Suchen
      </Button>
    </form>
  );
}
