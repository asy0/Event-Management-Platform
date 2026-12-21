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
import { requestHeaders } from "@/lib/client-request";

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
  waitlistOpen,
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
  waitlistOpen: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [remaining, setRemaining] = useState(seatsRemaining);
  const [done, setDone] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [leaveEmail, setLeaveEmail] = useState("");
  const [leaveNote, setLeaveNote] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const path = waitlistOpen
        ? `/api/v1/events/${eventId}/waitlist`
        : `/api/v1/events/${eventId}/registrations`;
      const response = await fetch(path, {
        method: "POST",
        headers: requestHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ name, email, answer }),
      });
      const data = (await response.json()) as {
        seatsRemaining?: number;
        position?: number;
        error?: { message: string };
      };
      if (!response.ok) {
        setError(data.error?.message ?? "Die Anmeldung konnte nicht gespeichert werden.");
        return;
      }
      if (waitlistOpen) {
        if (typeof data.position !== "number") {
          setError("Die Warteliste konnte nicht gespeichert werden.");
          return;
        }
        setWaiting(true);
      } else if (typeof data.seatsRemaining !== "number") {
        setError("Die Anmeldung konnte nicht gespeichert werden.");
        return;
      } else {
        setRemaining(data.seatsRemaining);
        setDone(true);
      }
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  async function leave(kind: "registration" | "waitlist") {
    setPending(true);
    setLeaveNote(null);
    try {
      const path =
        kind === "waitlist"
          ? `/api/v1/events/${eventId}/waitlist/leave`
          : `/api/v1/events/${eventId}/registrations/leave`;
      const response = await fetch(path, {
        method: "POST",
        headers: requestHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ email: leaveEmail }),
      });
      const data = (await response.json()) as { message?: string; error?: { message: string } };
      if (!response.ok) {
        setLeaveNote(data.error?.message ?? "Das hat nicht geklappt.");
        return;
      }
      setLeaveNote(data.message ?? "Erledigt.");
      setDone(false);
      setWaiting(false);
      router.refresh();
    } catch {
      setLeaveNote("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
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
      ) : waiting ? (
        <div
          className="grid gap-3"
          role="status"
        >
          <p className="font-heading text-3xl tracking-tight text-[oklch(0.42_0.1_75)]">Warteliste</p>
          <p className="text-sm leading-6 text-[oklch(0.38_0.06_75)]">
            {name.trim()}, du stehst auf der Warteliste. Wird ein Platz frei, rückst du in der
            Reihenfolge nach.
          </p>
        </div>
      ) : bookable || waitlistOpen ? (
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
            className="h-12 rounded-full bg-ketchup text-base text-white hover:bg-ketchup-deep"
          >
            {pending ? "Wird gespeichert…" : waitlistOpen ? "Auf die Warteliste" : "Platz zusagen"}
          </Button>
          <p className="text-center text-xs leading-5 text-muted-foreground">
            {waitlistOpen
              ? "Keine Mail. Wird ein Platz frei, rückt die Warteliste der Reihe nach nach."
              : "Keine Mail und kein Konto. Der Platz gilt, sobald du absendest."}
          </p>
        </form>
      ) : (
        <p className="rounded-xl bg-stone px-4 py-3 text-sm leading-6 text-muted-foreground">
          {closed
            ? "Die Anmeldung ist geschlossen. Der Termin bleibt sichtbar."
            : "Ausgebucht. Der Termin bleibt sichtbar, ein weiterer Platz wird nicht vergeben."}
        </p>
      )}
      {!done ? (
        <div className="grid gap-3 border-t border-border pt-4">
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void leave("registration");
            }}
          >
            <Label htmlFor="leave-email" className="text-[oklch(0.35_0.08_145)]">
              Angemeldet und doch verhindert?
            </Label>
            <Input
              id="leave-email"
              type="email"
              required
              placeholder="Dieselbe E-Mail"
              value={leaveEmail}
              onChange={(event) => setLeaveEmail(event.target.value)}
              className="h-11 rounded-xl"
            />
            <Button
              type="submit"
              disabled={pending}
              className="h-10 w-fit rounded-full bg-[oklch(0.55_0.15_145)] px-4 text-white hover:bg-[oklch(0.48_0.14_145)]"
            >
              Platz freigeben
            </Button>
          </form>
          {waitlistOpen || waiting ? (
            <form
              className="grid gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void leave("waitlist");
              }}
            >
              <Label htmlFor="leave-wait-email" className="text-ketchup-deep">
                Von der Warteliste nehmen
              </Label>
              <Input
                id="leave-wait-email"
                type="email"
                required
                placeholder="Dieselbe E-Mail"
                value={leaveEmail}
                onChange={(event) => setLeaveEmail(event.target.value)}
                className="h-11 rounded-xl"
              />
              <Button
                type="submit"
                disabled={pending}
                className="h-10 w-fit rounded-full bg-ketchup px-4 text-white hover:bg-ketchup-deep"
              >
                Warteliste verlassen
              </Button>
            </form>
          ) : null}
          {leaveNote ? <p className="text-sm text-muted-foreground">{leaveNote}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
