"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { requestHeaders } from "@/lib/client-request";

export function CancelEvent({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function cancel() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/events/${eventId}/cancel`, {
        method: "POST",
        headers: requestHeaders(),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Die Absage ist fehlgeschlagen.");
        return;
      }
      router.push(`/dashboard/events/${eventId}`);
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  if (!open) {
    return (
      <Button type="button" variant="outline" className="h-11" onClick={() => setOpen(true)}>
        Veranstaltung absagen
      </Button>
    );
  }

  return (
    <div className="grid gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
      <p className="text-sm leading-6">
        Die Veranstaltung bleibt gespeichert, nimmt aber keine Anmeldungen mehr an und verschwindet aus dem Programm.
      </p>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="destructive" disabled={pending} onClick={cancel}>
          {pending ? "Wird abgesagt…" : "Ja, absagen"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Zurück
        </Button>
      </div>
    </div>
  );
}
