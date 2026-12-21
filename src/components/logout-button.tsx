"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { resetFollowAccountSync } from "@/components/follows-store";
import { Button } from "@/components/ui/button";
import { requestHeaders } from "@/lib/client-request";
import { cn } from "cn";

export function LogoutButton({
  className,
  icon,
}: {
  className?: string;
  icon?: ReactNode;
}) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST", headers: requestHeaders() });
    resetFollowAccountSync();
    router.push("/");
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      className={cn("h-11 px-4 text-base", className)}
      onClick={logout}
    >
      {icon}
      Abmelden
    </Button>
  );
}
