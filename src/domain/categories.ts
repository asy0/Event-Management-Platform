export const CATEGORIES = [
  "workshop",
  "seminar",
  "meetup",
  "kultur",
  "sport",
  "sonstiges",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  workshop: "Workshop",
  seminar: "Seminar",
  meetup: "Treffen",
  kultur: "Kultur",
  sport: "Sport",
  sonstiges: "Sonstiges",
};

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}
