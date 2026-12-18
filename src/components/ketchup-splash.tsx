/** Kleines Markenzeichen im Header — geometrisch, ohne Clipart. */
export function KetchupMark() {
  return (
    <span className="catchup-mark" aria-hidden="true">
      <svg viewBox="0 0 32 40" className="size-8" fill="none">
        <path
          d="M16 1.8c0 0-11.2 14.6-11.2 23.2a11.2 11.2 0 1 0 22.4 0C27.2 16.4 16 1.8 16 1.8Z"
          fill="oklch(0.48 0.19 32)"
        />
        <path
          d="M11.2 24.6c1.4-3.8 4-6.6 4.8-11.4"
          stroke="oklch(1 0 0 / 0.35)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
