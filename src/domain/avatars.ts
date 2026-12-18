export const AVATAR_IDS = [
  "splash",
  "spark",
  "music",
  "leaf",
  "star",
  "flame",
  "heart",
  "coffee",
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export type AvatarStyle = {
  id: AvatarId;
  label: string;
  bg: string;
  fg: string;
  motion: "bob" | "spin" | "pulse" | "wiggle";
};

export const AVATARS: Record<AvatarId, AvatarStyle> = {
  splash: {
    id: "splash",
    label: "Spritzer",
    bg: "bg-ketchup",
    fg: "text-white",
    motion: "pulse",
  },
  spark: {
    id: "spark",
    label: "Funke",
    bg: "bg-[oklch(0.72_0.16_85)]",
    fg: "text-[oklch(0.28_0.06_70)]",
    motion: "wiggle",
  },
  music: {
    id: "music",
    label: "Note",
    bg: "bg-[oklch(0.52_0.16_330)]",
    fg: "text-white",
    motion: "bob",
  },
  leaf: {
    id: "leaf",
    label: "Blatt",
    bg: "bg-[oklch(0.58_0.14_150)]",
    fg: "text-white",
    motion: "bob",
  },
  star: {
    id: "star",
    label: "Stern",
    bg: "bg-[oklch(0.55_0.14_250)]",
    fg: "text-white",
    motion: "spin",
  },
  flame: {
    id: "flame",
    label: "Flamme",
    bg: "bg-[oklch(0.62_0.18_45)]",
    fg: "text-white",
    motion: "pulse",
  },
  heart: {
    id: "heart",
    label: "Herz",
    bg: "bg-[oklch(0.55_0.2_15)]",
    fg: "text-white",
    motion: "pulse",
  },
  coffee: {
    id: "coffee",
    label: "Tasse",
    bg: "bg-[oklch(0.48_0.08_55)]",
    fg: "text-white",
    motion: "wiggle",
  },
};

export function isAvatarId(value: unknown): value is AvatarId {
  return typeof value === "string" && (AVATAR_IDS as readonly string[]).includes(value);
}

export function avatarOf(value: string | null | undefined): AvatarStyle {
  return isAvatarId(value) ? AVATARS[value] : AVATARS.splash;
}
