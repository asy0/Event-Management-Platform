"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearValidity, setGermanValidity } from "@/components/validity";
import { requestHeaders } from "@/lib/client-request";
import { syncFollowsWithAccount } from "@/components/follows-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fieldClass =
  "h-12 rounded-md border-border bg-background px-4 text-base shadow-none transition focus-visible:border-ketchup focus-visible:ring-ketchup/25";

const submitClass =
  "mt-1 h-12 rounded-md bg-ketchup text-base text-white hover:bg-ketchup-deep";

function markValidity(event: React.FormEvent<HTMLInputElement>) {
  setGermanValidity(event.currentTarget);
}

function resetValidity(event: React.FormEvent<HTMLInputElement>) {
  clearValidity(event.currentTarget);
}

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: requestHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Die Anmeldung ist fehlgeschlagen.");
        return;
      }
      await syncFollowsWithAccount();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-2.5">
        <Label htmlFor="email" className="px-1 text-sm font-medium">
          E-Mail
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-2.5">
        <Label htmlFor="password" className="px-1 text-sm font-medium">
          Passwort
        </Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className={fieldClass}
        />
      </div>
      {error ? (
        <p role="alert" className="rounded-2xl bg-[oklch(0.96_0.04_25)] px-4 py-3 text-sm text-[oklch(0.48_0.16_25)]">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className={submitClass}>
        {pending ? "Wird geprüft…" : "Anmelden"}
      </Button>
      <p className="pt-1 text-center text-sm text-muted-foreground">
        Noch kein Konto?{" "}
        <Link
          href="/register"
          className="font-medium text-ketchup-deep underline underline-offset-4"
        >
          Für Veranstalter registrieren
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: requestHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Das Konto konnte nicht angelegt werden.");
        return;
      }
      await syncFollowsWithAccount();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-2.5">
        <Label htmlFor="name" className="px-1 text-sm font-medium">
          Name oder Vereinsname
        </Label>
        <Input
          id="name"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-2.5">
        <Label htmlFor="register-email" className="px-1 text-sm font-medium">
          E-Mail
        </Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-2.5">
        <Label htmlFor="register-password" className="px-1 text-sm font-medium">
          Passwort
        </Label>
        <Input
          id="register-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          onInput={resetValidity}
          onInvalid={markValidity}
          className={fieldClass}
        />
        <p className="px-1 text-sm text-muted-foreground">
          Mindestens 10 Zeichen, darunter ein Buchstabe und eine Ziffer.
        </p>
      </div>
      {error ? (
        <p role="alert" className="rounded-2xl bg-[oklch(0.96_0.04_25)] px-4 py-3 text-sm text-[oklch(0.48_0.16_25)]">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className={submitClass}>
        {pending ? "Wird angelegt…" : "Konto anlegen"}
      </Button>
    </form>
  );
}
