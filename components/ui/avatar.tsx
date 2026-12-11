import { cn } from "@/lib/cn";
import { readableTextColor } from "@/lib/color";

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
