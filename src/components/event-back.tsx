"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function EventBack() {
  const params = useSearchParams();
  const from = params.get("from");
  const href = from === "merkliste" ? "/merkliste" : "/";
  const label = from === "merkliste" ? "Zurück zur Merkliste" : "Zurück zum Programm";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" />
      {label}
    </Link>
  );
}
