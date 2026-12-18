import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { MerklisteShell } from "@/components/merkliste-shell";
import { currentOrganizer } from "@/lib/current";

export const metadata: Metadata = { title: "Merkliste" };

export default function MerklistePage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-muted" />}>
      <Merkliste />
    </Suspense>
  );
}

async function Merkliste() {
  await io();
  const session = await currentOrganizer();
  return <MerklisteShell loggedIn={Boolean(session)} />;
}
