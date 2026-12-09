import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type ChoiceChipProps = Omit<React.ComponentProps<"input">, "type" | "className" | "children"> & {
  /** radio: pick one (who paid). checkbox: pick any (who's in the split). */
  type: "radio" | "checkbox";
  children: React.ReactNode;
  className?: string;
};

/**
 * A native radio or checkbox drawn as a pill, for picking people. The input
 * stays in the page (visually hidden), so keyboard, forms and screen readers
 * work as usual. Selection shows as a check mark and a tint, never color alone.
 */
export function ChoiceChip({ type, children, className, checked, ...props }: ChoiceChipProps) {
  return (
    <label
      className={cn(
        "relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors select-none pointer-coarse:min-h-11",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
        checked
          ? "border-accent bg-accent-subtle font-semibold text-text-primary"
          : "border-border bg-surface text-text-secondary hover:border-text-tertiary hover:text-text-primary",
        className,
      )}
    >
      <input type={type} checked={checked} className="sr-only" {...props} />
      {children}
      <Check
        aria-hidden="true"
        strokeWidth={2.5}
        className={cn("size-3.5 shrink-0 text-accent", checked ? "visible" : "invisible")}
      />
    </label>
  );
}
