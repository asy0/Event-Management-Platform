import {
  Coffee,
  Droplets,
  Flame,
  Heart,
  Leaf,
  Music2,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";
import { avatarOf, type AvatarId } from "@/domain/avatars";
import { cn } from "cn";

const ICONS: Record<AvatarId, LucideIcon> = {
  splash: Droplets,
  spark: Sparkles,
  music: Music2,
  leaf: Leaf,
  star: Star,
  flame: Flame,
  heart: Heart,
  coffee: Coffee,
};

export function OrganizerAvatar({
  avatar,
  name,
  size = "md",
  className,
}: {
  avatar: string | null | undefined;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const style = avatarOf(avatar);
  const Icon = ICONS[style.id];
  const sizeClass =
    size === "lg" ? "size-14 text-base" : size === "sm" ? "size-8 text-xs" : "size-10 text-sm";
  const iconClass = size === "lg" ? "size-6" : size === "sm" ? "size-3.5" : "size-4.5";

  return (
    <span
      title={name}
      aria-hidden="true"
      className={cn(
        "avatar-chip inline-flex shrink-0 items-center justify-center rounded-full shadow-sm",
        sizeClass,
        style.bg,
        style.fg,
        `avatar-${style.motion}`,
        className,
      )}
    >
      <Icon className={cn(iconClass, "avatar-glyph")} />
    </span>
  );
}
