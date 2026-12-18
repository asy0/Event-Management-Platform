"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MessageSquare, User } from "lucide-react";
import { SeatMeter } from "@/components/seat-meter";
import { ShareEvent } from "@/components/share-event";
import { formatLong } from "@/domain/time";
import { clearValidity, setGermanValidity } from "@/components/validity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fieldClass =
  "h-12 rounded-xl border-border bg-background pl-11 text-base shadow-none focus-visible:border-ketchup focus-visible:ring-ketchup/25 md:text-base";

export function GuestForm({
  eventId,
  capacity,
  seatsRemaining,
  bookable,
  closed,
  title,
  location,
  startsAt,
  question,
}: {
  eventId: string;
  capacity: number;
  seatsRemaining: number;
  bookable: boolean;
  closed: boolean;
  title: string;
  location: string;
  startsAt: string;
  question: string | null;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [remaining, setRemaining] = useState(seatsRemaining);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/events/${eventId}/registrations`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, answer }),
      });
      const data = (await response.json()) as {
        seatsRemaining?: number;
        error?: { message: string };
      };
      if (!response.ok || typeof data.seatsRemaining !== "number") {
        setError(data.error?.message ?? "Die Anmeldung konnte nicht gespeichert werden.");
        return;
      }
      setRemaining(data.seatsRemaining);
      setDone(true);
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4">
      <SeatMeter remaining={remaining} capacity={capacity} />
      {done ? (
        <div className="grid gap-3" role="status">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Dein Platz
          </p>
          <p className="font-heading text-3xl tracking-tight">{name.trim()}</p>
          <p className="text-lg font-medium">{title}</p>
          <p className="text-sm leading-6">{formatLong(startsAt)}</p>
          <p className="text-sm leading-6 text-muted-foreground">{location}</p>
          <p className="text-sm leading-6 text-muted-foreground">
            Keine Mail. Zeig diese Karte her oder fotografiere sie.
          </p>
          <ShareEvent title={title} path={`/events/${eventId}`} label="Termin weitergeben" />
        </div>
      ) : bookable ? (
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="guest-name">Name</Label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="guest-name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                placeholder="Vor- und Nachname"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onInput={(event) => clearValidity(event.currentTarget)}
                onInvalid={(event) => setGermanValidity(event.currentTarget)}
                className={fieldClass}
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="guest-email">E-Mail</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="guest-email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onInput={(event) => clearValidity(event.currentTarget)}
                onInvalid={(event) => setGermanValidity(event.currentTarget)}
                className={fieldClass}
              />
            </div>
          </div>
          {question ? (
            <div className="grid gap-1.5">
              <Label htmlFor="guest-answer">{question}</Label>
              <div className="relative">
                <MessageSquare className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="guest-answer"
                  required
                  maxLength={200}
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className="h-12 rounded-xl bg-ketchup text-base text-white hover:bg-ketchup-deep"
          >
            {pending ? "Wird gespeichert…" : "Platz zusagen"}
          </Button>
          <p className="text-center text-xs leading-5 text-muted-foreground">
            Keine Mail und kein Konto. Der Platz gilt, sobald du absendest.
          </p>
        </form>
      ) : (
        <p className="rounded-xl bg-stone px-4 py-3 text-sm leading-6 text-muted-foreground">
          {closed
            ? "Die Anmeldung ist geschlossen. Der Termin bleibt sichtbar."
            : "Ausgebucht. Der Termin bleibt sichtbar, ein weiterer Platz wird nicht vergeben."}
        </p>
      )}
    </div>
  );
}
