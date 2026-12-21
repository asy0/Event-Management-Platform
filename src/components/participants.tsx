"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { RegistrationView, WaitlistView } from "@/domain/registration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestHeaders } from "@/lib/client-request";

export function Participants({
  eventId,
  capacity,
  question,
  bookable,
  people,
  waitlist,
}: {
  eventId: string;
  capacity: number;
  question: string | null;
  bookable: boolean;
  people: RegistrationView[];
  waitlist: WaitlistView[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [answer, setAnswer] = useState("");
  const [note, setNote] = useState("");
  const needle = query.trim().toLowerCase();

  const confirmed = people.filter((person) => person.status === "confirmed").length;
  const visible = useMemo(
    () =>
      people.filter((person) => {
        if (!needle) return true;
        return (
          person.name.toLowerCase().includes(needle) ||
          person.email.toLowerCase().includes(needle) ||
          (person.answer ?? "").toLowerCase().includes(needle)
        );
      }),
    [people, needle],
  );
  const active = visible.filter((person) => person.status === "confirmed");
  const released = visible.filter((person) => person.status === "cancelled");

  async function send(url: string, method: string, body?: unknown) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(url, {
        method,
        headers: requestHeaders(body ? { "content-type": "application/json" } : undefined),
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Das hat nicht geklappt.");
        return;
      }
      setName("");
      setEmail("");
      setAnswer("");
      setNote("");
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {confirmed} von {capacity} angemeldet
          {people.length - confirmed > 0 ? ` · ${people.length - confirmed} abgesagt` : ""}
        </p>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name oder E-Mail"
            aria-label="Teilnehmende suchen"
            className="h-10 w-full rounded-full border border-input bg-card pr-3 pl-9 text-sm"
          />
        </div>
      </div>

      {active.length === 0 && released.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {people.length === 0 ? "Noch niemand hat sich angemeldet." : "Niemand passt auf die Suche."}
        </p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {active.map((person) => (
            <PersonRow
              key={person.id}
              person={person}
              pending={pending}
              onRelease={() =>
                void send(
                  `/api/v1/events/${eventId}/registrations/${person.id}/cancel`,
                  "POST",
                )
              }
              onNote={(value) =>
                void send(`/api/v1/events/${eventId}/registrations/${person.id}`, "PATCH", {
                  note: value,
                })
              }
            />
          ))}
          {released.map((person) => (
            <PersonRow key={person.id} person={person} pending={pending} />
          ))}
        </ul>
      )}

      {waitlist.length > 0 ? (
        <div className="grid gap-2">
          <h3 className="text-lg font-semibold">Warteliste</h3>
          <p className="text-sm text-muted-foreground">
            Wird ein Platz frei, rückt die erste Person nach.
          </p>
          <ol className="divide-y divide-border border-y border-border">
            {waitlist.map((person, index) => (
              <li key={person.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <p>
                  {index + 1}. {person.name}
                </p>
                <p className="text-sm text-muted-foreground">{person.email}</p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {bookable ? (
        <form
          className="grid gap-4 rounded-2xl border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void send(`/api/v1/events/${eventId}/registrations/add`, "POST", {
              name,
              email,
              answer,
              note,
            });
          }}
        >
          <div>
            <h3 className="text-lg font-semibold">Jemand hat angerufen</h3>
            <p className="text-sm text-muted-foreground">
              Dieselbe Platzgrenze, dieselbe E-Mail nur einmal.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="staff-name">Name</Label>
              <Input id="staff-name" required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="h-11" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="staff-email">E-Mail</Label>
              <Input id="staff-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11" />
            </div>
          </div>
          {question ? (
            <div className="grid gap-2">
              <Label htmlFor="staff-answer">{question}</Label>
              <Input id="staff-answer" required maxLength={200} value={answer} onChange={(event) => setAnswer(event.target.value)} className="h-11" />
            </div>
          ) : null}
          <div className="grid gap-2">
            <Label htmlFor="staff-note">Notiz, nur für dich</Label>
            <Input id="staff-note" maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} className="h-11" />
          </div>
          <Button type="submit" disabled={pending} className="h-10 w-fit px-4">
            {pending ? "Wird gespeichert…" : "Eintragen"}
          </Button>
        </form>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function PersonRow({
  person,
  pending,
  onRelease,
  onNote,
}: {
  person: RegistrationView;
  pending: boolean;
  onRelease?: () => void;
  onNote?: (note: string) => void;
}) {
  const [draft, setDraft] = useState(person.note ?? "");
  const [confirming, setConfirming] = useState(false);
  const gone = person.status === "cancelled";

  return (
    <li className="grid gap-3 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className={gone ? "text-muted-foreground line-through" : "font-medium"}>{person.name}</p>
        <p className="text-sm text-muted-foreground">{person.email}</p>
      </div>
      {person.answer ? <p className="text-sm">{person.answer}</p> : null}
      {gone ? (
        <p className="text-sm text-muted-foreground">Abgesagt. Der Platz ist frei.{person.note ? ` Notiz: ${person.note}` : ""}</p>
      ) : (
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-48 flex-1 gap-1">
            <Label htmlFor={`note-${person.id}`} className="text-xs text-muted-foreground">
              Notiz, nur für dich
            </Label>
            <Input
              id={`note-${person.id}`}
              maxLength={200}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="h-9"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={pending || draft === (person.note ?? "")}
            onClick={() => onNote?.(draft)}
          >
            Notiz speichern
          </Button>
          {confirming ? (
            <Button type="button" variant="destructive" disabled={pending} onClick={onRelease}>
              Wirklich freigeben
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
              Platz freigeben
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
