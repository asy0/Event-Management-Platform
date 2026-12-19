import { seatsLabel, seatTone } from "@/domain/registration";

const TONE = {
  open: {
    track: "bg-[oklch(0.93_0.05_145)]",
    fill: "bg-[oklch(0.62_0.17_145)]",
    text: "text-[oklch(0.4_0.12_145)]",
  },
  tight: {
    track: "bg-[oklch(0.94_0.06_95)]",
    fill: "bg-[oklch(0.78_0.16_85)]",
    text: "text-[oklch(0.46_0.12_75)]",
  },
  full: {
    track: "bg-[oklch(0.93_0.04_27)]",
    fill: "bg-[oklch(0.55_0.2_27)]",
    text: "text-[oklch(0.46_0.16_27)]",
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
