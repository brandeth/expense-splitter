import { cn } from "@/lib/cn";

export type SegmentedControlProps<T extends string> = {
  /** The group's visible label. */
  legend: string;
  /** Hide the legend visually; it stays the group's accessible name. */
  hideLegend?: boolean;
  name: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
  /** "solid" fills the choice with the accent, where it's a main control on a phone screen. */
  tone?: "quiet" | "solid";
  className?: string;
};

/**
 * One choice from a few, shown side by side: native radios in a fieldset, so
 * arrow keys move between options and the choice is posted with the form.
 */
export function SegmentedControl<T extends string>({
  legend,
  hideLegend = false,
  name,
  value,
  options,
  onChange,
  tone = "quiet",
  className,
}: SegmentedControlProps<T>) {
  return (
    <fieldset className={className}>
      <legend className={cn("mb-1.5 text-sm font-medium", hideLegend && "sr-only")}>{legend}</legend>
      <div
        className="grid gap-1 rounded-md border border-border bg-bg-secondary p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex min-h-9 cursor-pointer items-center justify-center rounded-sm border px-2 text-center text-sm transition-colors select-none pointer-coarse:min-h-11",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
                selected
                  ? tone === "solid"
                    ? "border-transparent bg-accent-solid font-semibold text-on-accent"
                    : "border-border bg-surface font-semibold text-text-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
