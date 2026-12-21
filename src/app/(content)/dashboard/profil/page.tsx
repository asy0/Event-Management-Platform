import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { DeleteAccount } from "@/components/delete-account";
import { ProfileForm } from "@/components/profile-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { currentOrganizer } from "@/lib/current";
import { getOrganizerAccount } from "@/services/organizer-service";

export const metadata = { title: "Profil" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-muted" />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  await io();
  const session = await currentOrganizer();
  if (!session) redirect("/login");
  const organizer = await getOrganizerAccount(session.id);

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <p className="text-sm text-muted-foreground">
            <Link href="/dashboard" className="underline underline-offset-4">
              Arbeitsbereich
            </Link>
          </p>
          <h1 className="font-heading text-4xl tracking-tight">Profil</h1>
          <p className="max-w-lg text-sm leading-6 text-muted-foreground">
            Avatar, Name und Kurzinfo erscheinen oben in der Navigation und auf deiner öffentlichen
            Veranstalterseite.
          </p>
        </div>
        <Link
          href={`/veranstalter/${organizer.id}`}
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full px-4")}
        >
          <ExternalLink className="size-4" />
          Öffentliche Seite
        </Link>
      </div>
      <ProfileForm
        initial={{
          name: organizer.name,
          bio: organizer.bio ?? "",
          websiteUrl: organizer.websiteUrl ?? "",
          email: organizer.email,
          avatar: organizer.avatar,
        }}
      />
      <DeleteAccount />
    </div>
  );
}
