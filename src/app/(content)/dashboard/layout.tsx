import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { currentOrganizer } from "@/lib/current";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="h-40 rounded-xl bg-muted" />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await io();
  const organizer = await currentOrganizer();
  if (!organizer) redirect("/login");
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Angemeldet als {organizer.name} · {organizer.email}
        </p>
        <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Link href="/dashboard" className="underline-offset-4 hover:underline">
            Übersicht
          </Link>
          <Link href="/dashboard/profil" className="underline-offset-4 hover:underline">
            Profil
          </Link>
          <Link href="/dashboard/events/new" className="underline-offset-4 hover:underline">
            Neu anlegen
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
