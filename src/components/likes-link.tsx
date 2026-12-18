"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";
import { useLikes } from "@/components/likes-store";
import { cn } from "cn";

export function LikesLink() {
  const likes = useLikes();
  const path = usePathname();
  const here = path === "/merkliste";

  return (
    <Link
      href="/merkliste"
      className={cn(
        "inline-flex items-center gap-2 text-base hover:text-foreground",
        here ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      <Heart className={cn("size-5", likes.length > 0 && "fill-current text-ketchup")} />
      Merkliste
      {likes.length > 0 ? (
        <span className="rounded-md bg-ketchup px-1.5 text-xs font-medium text-white">
          {likes.length}
        </span>
      ) : null}
    </Link>
  );
}
