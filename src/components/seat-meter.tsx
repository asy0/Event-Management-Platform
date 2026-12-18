import { seatsLabel, seatTone } from "@/domain/registration";

const TONE = {
  open: {
    track: "bg-stone",
    fill: "bg-ink",
    text: "text-ink",
  },
  tight: {
    track: "bg-stone",
    fill: "bg-ketchup",
    text: "text-ketchup-deep",
  },
  full: {
    track: "bg-stone",
    fill: "bg-ketchup-deep",
    text: "text-ketchup-deep",
  },
} as const;

export function SeatMeter({
  remaining,
  capacity,
}: {
  remaining: number;
  capacity: number;
}) {
  const taken = Math.min(capacity, Math.max(0, capacity - remaining));
  const width = capacity === 0 ? 100 : (taken / capacity) * 100;
  const tone = TONE[seatTone(remaining, capacity)];

  return (
    <div className="flex min-w-28 flex-wrap items-center gap-x-3 gap-y-1.5">
      <p className={`text-xs font-medium ${tone.text}`}>{seatsLabel(remaining, capacity)}</p>
      <div
        className={`h-2.5 min-w-28 flex-1 overflow-hidden rounded-full ${tone.track}`}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={taken}
        aria-label={seatsLabel(remaining, capacity)}
      >
        <div className={`h-full rounded-full ${tone.fill}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
