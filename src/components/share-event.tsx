"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export function ShareEvent({
  title,
  path,
  label = "Teilen",
  className,
}: {
  title: string;
  path: string;
  label?: string;
  className?: string;
}) {
  const [notice, setNotice] = useState<string | null>(null);

  async function onShare() {
    const url = new URL(path, window.location.href).toString();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        setNotice(null);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link kopiert.");
    } catch {
      setNotice(url);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => void onShare()}
        className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-4", className)}
      >
        <Share2 className="size-4" />
        {label}
      </button>
      {notice ? <span className="max-w-xs text-xs break-all text-muted-foreground">{notice}</span> : null}
    </span>
  );
}
