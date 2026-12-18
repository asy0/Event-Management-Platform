/**
 * Ein festes Hero-Bild — ohne Video-Wechsel oder zusätzliche Szenen.
 */
export function HeroMedia() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- full-bleed hero still, no layout shift
    <img
      src="/hero/hero-lock.jpg"
      alt=""
      aria-hidden="true"
      className="hero-still absolute inset-0 size-full object-cover"
    />
  );
}
