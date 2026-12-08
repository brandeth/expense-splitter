import { cn } from "@/lib/cn";

// Small text stays on the plain background: in light mode the owe/owed/success
// colors on their *-subtle tints are about 4.3:1, under AA for small text.
const tones = {
  neutral: "border-border text-text-secondary",
  accent: "border-transparent bg-accent-subtle text-accent",
  success: "border-success/40 text-success",
  // Light-mode warning (#B5790A) is about 3.7:1 on white, so the text stays neutral.
  warning: "border-warning text-text-primary",
  owe: "border-owe/40 text-owe",
  owed: "border-owed/40 text-owed",
} as const;

export type BadgeProps = React.ComponentProps<"span"> & { tone?: keyof typeof tones };

/** Small mono tag: split type, "Settlement", "Recurring". */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-px font-mono text-xs font-medium whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
