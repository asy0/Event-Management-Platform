import type { Category } from "@/domain/categories";
import { COVER_BY_EVENT } from "@/lib/vienna-events";
import { cn } from "cn";

// Real photographs, Unsplash License. Not generated.
// wheel photo-1493106641515-6b5631de4bb9
// cups photo-1610701596007-11502861dcfa
// paint photo-1513364776144-60967b0f800f
// seminar photo-1524178232363-1fb2b075b655
// group photo-1523240795612-9a054b0db644
// cafe photo-1521017432531-fbd92d768814
// room photo-1517248135467-4c7edcad34c4
// mic photo-1475721027785-f74eccf877e2
// shelves photo-1507842217343-583bb7270b66
// runners photo-1552674605-db6ffd4facb5
// trail photo-1486218119243-13883505764c

const BY_EVENT: Record<string, string> = {
  "20000000-0000-4000-8000-000000000001": "/covers/wheel.jpg",
  "20000000-0000-4000-8000-000000000002": "/covers/seminar.jpg",
  "20000000-0000-4000-8000-000000000003": "/covers/mic.jpg",
  "20000000-0000-4000-8000-000000000004": "/covers/paint.jpg",
  "20000000-0000-4000-8000-000000000005": "/covers/room.jpg",
  "20000000-0000-4000-8000-000000000006": "/covers/runners.jpg",
  "20000000-0000-4000-8000-000000000007": "/covers/cafe.jpg",
};

const BY_CATEGORY: Record<Category, readonly string[]> = {
  workshop: ["/covers/wheel.jpg", "/covers/cups.jpg", "/covers/paint.jpg"],
  seminar: ["/covers/seminar.jpg", "/covers/group.jpg"],
  meetup: ["/covers/cafe.jpg", "/covers/room.jpg"],
  kultur: ["/covers/mic.jpg", "/covers/shelves.jpg"],
  sport: ["/covers/runners.jpg", "/covers/trail.jpg"],
  sonstiges: ["/covers/room.jpg", "/covers/shelves.jpg"],
};

function pick(seed: string, options: readonly string[]): string {
  let n = 0;
  for (let i = 0; i < seed.length; i++) n = (n + seed.charCodeAt(i) * (i + 3)) % 997;
  return options[n % options.length] ?? options[0];
}

export function coverSrc(category: Category, seed: string): string {
  return COVER_BY_EVENT[seed] ?? BY_EVENT[seed] ?? pick(seed, BY_CATEGORY[category]);
}

export function EventCover({
  category,
  seed,
  className,
  alt = "",
}: {
  category: Category;
  seed: string;
  className?: string;
  alt?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={coverSrc(category, seed)}
      alt={alt}
      className={cn("block h-full w-full object-cover", className)}
    />
  );
}

export function DateBadge({ startsAt }: { startsAt: string }) {
  const date = new Date(startsAt);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("de-AT", { timeZone: "Europe/Vienna", ...options }).format(date);

  return (
    <span className="inline-grid min-w-14 justify-items-center rounded-md bg-white px-2 py-1 text-center text-black shadow-sm">
      <span className="text-[0.65rem] font-semibold tracking-wide uppercase">
        {format({ month: "short" })}
      </span>
      <span className="text-xl leading-none font-semibold">{format({ day: "numeric" })}</span>
      <span className="text-[0.65rem] text-neutral-500 capitalize">{format({ weekday: "short" })}</span>
    </span>
  );
}
