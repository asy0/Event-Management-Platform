import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { FollowsPanel } from "@/components/follows-panel";
import { currentOrganizer } from "@/lib/current";

export const metadata: Metadata = { title: "Folgen" };

export default function FollowsPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-muted" />}>
      <Follows />
    </Suspense>
  );
}

async function Follows() {
  await io();
  const session = await currentOrganizer();
  if (!session) redirect("/login");

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <h1 className="font-heading text-4xl tracking-tight">Folgen</h1>
        <p className="max-w-xl text-sm leading-6 text-muted-foreground">
          Veranstalter, denen du folgst, und ihre neuen Termine.
        </p>
      </div>
      <FollowsPanel />
    </div>
  );
}
