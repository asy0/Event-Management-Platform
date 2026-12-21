"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AVATARS, AVATAR_IDS, type AvatarId } from "@/domain/avatars";
import { OrganizerAvatar } from "@/components/organizer-avatar";
import { clearValidity, setGermanValidity } from "@/components/validity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";
import { requestHeaders } from "@/lib/client-request";

const fieldClass =
  "h-12 rounded-md border-border bg-background px-4 text-base shadow-none";

export function ProfileForm({
  initial,
}: {
  initial: {
    name: string;
    bio: string;
    websiteUrl: string;
    email: string;
    avatar: AvatarId;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [bio, setBio] = useState(initial.bio);
  const [websiteUrl, setWebsiteUrl] = useState(initial.websiteUrl);
  const [avatar, setAvatar] = useState<AvatarId>(initial.avatar);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/v1/me", {
        method: "PATCH",
        headers: requestHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ name, bio, websiteUrl, avatar }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setError(data.error?.message ?? "Das Profil konnte nicht gespeichert werden.");
        return;
      }
      setNotice("Profil gespeichert.");
      router.refresh();
    } catch {
      setError("Die Verbindung ist abgebrochen. Bitte noch einmal versuchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-5">
      <div className="grid gap-2.5">
        <Label>Avatar</Label>
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white/70 p-4">
          <OrganizerAvatar avatar={avatar} name={name || "Profil"} size="lg" />
          <p className="text-sm text-muted-foreground">
            Aktuell: <span className="font-medium text-foreground">{AVATARS[avatar].label}</span>
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {AVATAR_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setAvatar(id)}
              aria-pressed={avatar === id}
              aria-label={AVATARS[id].label}
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl border p-2 transition",
                avatar === id
                  ? "border-ketchup bg-stone"
                  : "border-transparent hover:bg-muted/60",
              )}
            >
              <OrganizerAvatar avatar={id} name={AVATARS[id].label} size="md" />
              <span className="text-[0.65rem] text-muted-foreground">{AVATARS[id].label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-2.5">
        <Label htmlFor="profile-email">E-Mail</Label>
        <Input id="profile-email" value={initial.email} disabled className={fieldClass} />
        <p className="px-1 text-sm text-muted-foreground">
          Die E-Mail bleibt die Anmeldung und ändert sich hier nicht.
        </p>
      </div>
      <div className="grid gap-2.5">
        <Label htmlFor="profile-name">Anzeigename</Label>
        <Input
          id="profile-name"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          onInput={(event) => clearValidity(event.currentTarget)}
          onInvalid={(event) => setGermanValidity(event.currentTarget)}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-2.5">
        <Label htmlFor="profile-bio">Kurzinfo</Label>
        <textarea
          id="profile-bio"
          maxLength={600}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          rows={4}
          placeholder="Wofür steht ihr? Was für Termine legt ihr an?"
          className="min-h-28 rounded-2xl border border-border bg-background px-4 py-3 text-base shadow-none outline-none focus-visible:border-ketchup focus-visible:ring-[3px] focus-visible:ring-ketchup/25"
        />
      </div>
      <div className="grid gap-2.5">
        <Label htmlFor="profile-website">Homepage, optional</Label>
        <Input
          id="profile-website"
          type="url"
          value={websiteUrl}
          onChange={(event) => setWebsiteUrl(event.target.value)}
          placeholder="https://"
          className={fieldClass}
        />
      </div>
      {error ? (
        <p role="alert" className="rounded-2xl bg-[oklch(0.96_0.04_25)] px-4 py-3 text-sm text-[oklch(0.48_0.16_25)]">
          {error}
        </p>
      ) : null}
      {notice ? <p className="text-sm text-[oklch(0.42_0.1_160)]">{notice}</p> : null}
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="h-12 rounded-md bg-ketchup px-5 text-white hover:bg-ketchup-deep"
      >
        {pending ? "Wird gespeichert…" : "Profil speichern"}
      </Button>
    </form>
  );
}
