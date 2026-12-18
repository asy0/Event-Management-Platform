import { Suspense } from "react";
import { io } from "next/cache";
import { FollowsLink } from "@/components/follows-link";
import { currentOrganizer } from "@/lib/current";

export async function FollowsNav() {
  await io();
  const session = await currentOrganizer();
  if (!session) return null;
  return (
    <Suspense fallback={<span className="text-base text-muted-foreground">Folgen</span>}>
      <FollowsLink />
    </Suspense>
  );
}
