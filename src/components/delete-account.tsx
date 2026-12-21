"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestHeaders } from "@/lib/client-request";

export function DeleteAccount() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function remove() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/me", {
        method: "DELETE",
        headers: requestHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Das Konto konnte nicht gelöscht werden.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="grid max-w-xl gap-3 border-t border-border pt-8">
      <h2 className="font-heading text-2xl tracking-tight">Konto löschen</h2>
      <p className="text-sm leading-6 text-muted-foreground">
        Dabei verschwinden das Konto, die eigenen Termine und die Anmeldungen dazu. Das lässt sich
        nicht rückgängig machen.
      </p>
      <div className="grid gap-2">
        <Label htmlFor="delete-password">Passwort zur Bestätigung</Label>
        <Input
          id="delete-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-12 rounded-md border-border bg-background px-4 text-base shadow-none"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {confirming ? (
        <Button
          type="button"
          variant="destructive"
          disabled={pending || password.length === 0}
          onClick={() => void remove()}
          className="h-11 w-fit rounded-full px-4"
        >
          {pending ? "Wird gelöscht…" : "Konto wirklich löschen"}
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          disabled={password.length === 0}
          onClick={() => setConfirming(true)}
          className="h-11 w-fit rounded-full px-4"
        >
          Konto löschen
        </Button>
      )}
    </section>
  );
}
