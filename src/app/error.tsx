"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto grid max-w-lg gap-4 px-4 py-8">
      <h1 className="font-heading text-4xl tracking-tight">Die Seite konnte nicht geladen werden.</h1>
      <p className="text-sm leading-6 text-muted-foreground">
        Der letzte Schritt ist fehlgeschlagen. Ein neuer Versuch lädt die Daten noch einmal.
      </p>
      <Button type="button" className="h-11 w-fit" onClick={() => reset()}>
        Nochmal versuchen
      </Button>
    </div>
  );
}
