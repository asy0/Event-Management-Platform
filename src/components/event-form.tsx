"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/domain/categories";
import { wallTimeToUtc } from "@/domain/time";
import { requestHeaders } from "@/lib/client-request";
import { clearValidity, setGermanValidity } from "@/components/validity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type EventFormValues = {
  title: string;
  description: string;
  location: string;
  category: Category;
  startsAt: string;
  endsAt: string;
  closesAt: string;
  capacity: string;
  unlisted: boolean;
  guestQuestion: string;
  priceEuro: string;
  infoUrl: string;
};

const fieldClass = "h-11 bg-card px-3 text-base";

function markValidity(event: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
  setGermanValidity(event.currentTarget);
}

function resetValidity(event: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
  clearValidity(event.currentTarget);
}

export function EventForm({
  initial,
  submitLabel,
  endpoint,
  method,
}: {
  initial: EventFormValues;
  submitLabel: string;
  endpoint: string;
  method: "POST" | "PATCH";
}) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  function set<K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const startsAt = wallTimeToUtc(values.startsAt);
    const endsAt = wallTimeToUtc(values.endsAt);
    if (!startsAt || !endsAt) {
      setError("Beginn oder Ende ist kein gültiger Zeitpunkt.");
      return;
    }
    const capacity = Number(values.capacity);
    if (!Number.isInteger(capacity)) {
      setError("Die Platzzahl muss eine ganze Zahl sein.");
      return;
    }
    let closesAt: string | null = null;
    if (values.closesAt) {
      const parsed = wallTimeToUtc(values.closesAt);
      if (!parsed) {
        setError("Der Anmeldeschluss ist kein gültiger Zeitpunkt.");
        return;
      }
      closesAt = parsed.toISOString();
    }

    setPending(true);
    try {
      const response = await fetch(endpoint, {
        method,
        headers: requestHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({
          title: values.title,
          description: values.description,
          location: values.location,
          category: values.category,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          closesAt,
          capacity,
          unlisted: values.unlisted,
          guestQuestion: values.guestQuestion,
          priceEuro: values.priceEuro === "" ? 0 : Number(values.priceEuro),
          infoUrl: values.infoUrl.trim() || null,
        }),
      });
      const data = (await response.json()) as {
        event?: { id: string };
        error?: { message: string };
      };
      if (!response.ok || !data.event) {
        setError(data.error?.message ?? "Die Veranstaltung konnte nicht gespeichert werden.");
        return;
      }
      router.push(`/dashboard/events/${data.event.id}`);
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="title">Titel</Label>
        <Input
          id="title"
          required
          maxLength={200}
          value={values.title}
          onChange={(event) => set("title", event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="category">Art</Label>
          <select
            id="category"
            value={values.category}
            onChange={(event) => set("category", event.target.value as Category)}
            className="h-11 rounded-lg border border-input bg-card px-3 text-base"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="capacity">Plätze</Label>
          <Input
            id="capacity"
            required
            inputMode="numeric"
            min={1}
            max={10000}
            value={values.capacity}
            onChange={(event) => set("capacity", event.target.value)}
            onInput={resetValidity}
            onInvalid={markValidity}
            className={fieldClass}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="location">Ort</Label>
        <Input
          id="location"
          required
          maxLength={255}
          value={values.location}
          onChange={(event) => set("location", event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="startsAt">Beginn</Label>
          <Input
            id="startsAt"
            type="datetime-local"
            required
            value={values.startsAt}
            onChange={(event) => set("startsAt", event.target.value)}
            onInput={resetValidity}
            onInvalid={markValidity}
            className={fieldClass}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="endsAt">Ende</Label>
          <Input
            id="endsAt"
            type="datetime-local"
            required
            value={values.endsAt}
            onChange={(event) => set("endsAt", event.target.value)}
            onInput={resetValidity}
            onInvalid={markValidity}
            className={fieldClass}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="closesAt">Anmeldeschluss, optional</Label>
        <Input
          id="closesAt"
          type="datetime-local"
          value={values.closesAt}
          onChange={(event) => set("closesAt", event.target.value)}
          className={fieldClass}
        />
        <p className="text-sm text-muted-foreground">
          Leer lassen heißt: einschreiben geht bis zum Beginn. Sonst schließt das Formular früher.
        </p>
      </div>
      <p className="text-sm text-muted-foreground">Zeiten gelten als Europe/Vienna, unabhängig von der Uhr des Browsers.</p>
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-1 size-4"
          checked={values.unlisted}
          onChange={(event) => set("unlisted", event.target.checked)}
        />
        <span>
          Nur mit Link
          <span className="mt-1 block text-muted-foreground">
            Der Termin steht nicht im Programm. Wer den Link hat, kann sich einschreiben.
          </span>
        </span>
      </label>
      <div className="grid gap-2">
        <Label htmlFor="guestQuestion">Eine Frage an die Gäste, optional</Label>
        <Input
          id="guestQuestion"
          maxLength={160}
          value={values.guestQuestion}
          onChange={(event) => set("guestQuestion", event.target.value)}
          placeholder="Zum Beispiel: Instrument dabei?"
          className={fieldClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="priceEuro">Preis in Euro</Label>
          <Input
            id="priceEuro"
            inputMode="numeric"
            min={0}
            max={100000}
            value={values.priceEuro}
            onChange={(event) => set("priceEuro", event.target.value)}
            placeholder="0"
            className={fieldClass}
          />
          <p className="text-sm text-muted-foreground">0 heißt Eintritt frei. Zahlung läuft nicht über CatchUp.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="infoUrl">Homepage, optional</Label>
          <Input
            id="infoUrl"
            type="url"
            maxLength={500}
            value={values.infoUrl}
            onChange={(event) => set("infoUrl", event.target.value)}
            placeholder="https://"
            className={fieldClass}
          />
          <p className="text-sm text-muted-foreground">Link zu deiner Seite oder mehr Infos zum Termin.</p>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Beschreibung</Label>
        <Textarea
          id="description"
          required
          rows={6}
          maxLength={4000}
          value={values.description}
          onChange={(event) => set("description", event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className="min-h-36 bg-card px-3 py-3 text-base"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className="h-11 px-5">
        {pending ? "Wird gespeichert…" : submitLabel}
      </Button>
    </form>
  );
}
