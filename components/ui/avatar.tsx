import { cn } from "@/lib/cn";

const sizes = {
  sm: "size-6 text-[0.625rem]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
} as const;

/** First letters of the first and last name: "Alex Chen" -> "AC". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/** Picks dark or light initials for the best contrast on a hex background. */
function readableTextColor(hex: string): string {
  const value = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(value)) return "#0a0d13";
  const channel = (offset: number) => {
    const c = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  // Contrast against near-black vs. white; pick the higher one.
  const onDark = (luminance + 0.05) / (0.004 + 0.05);
  const onLight = 1.05 / (luminance + 0.05);
  return onDark >= onLight ? "#0a0d13" : "#ffffff";
}

export type AvatarProps = {
  name: string;
  /** Member's avatarColor (hex). */
  color: string;
  size?: keyof typeof sizes;
  className?: string;
};

/**
 * Colored initials circle. Decorative: the member's name must also appear as
 * text nearby (or in an accessible label on the parent).
 */
export function Avatar({ name, color, size = "md", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide select-none",
        sizes[size],
        className,
      )}
      style={{ backgroundColor: color, color: readableTextColor(color) }}
    >
      {initials(name)}
    </span>
  );
}

/** Overlapping avatars for a member list, e.g. a group header. */
export function AvatarStack({
  members,
  size = "md",
  className,
}: {
  members: Array<{ id: string; name: string; avatarColor: string }>;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span className={cn("flex -space-x-1.5", className)}>
      {members.map((member) => (
        <Avatar
          key={member.id}
          name={member.name}
          color={member.avatarColor}
          size={size}
          className="ring-2 ring-bg-primary"
        />
      ))}
    </span>
  );
}
