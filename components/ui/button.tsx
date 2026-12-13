import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-outline";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors " +
  "disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

const variants: Record<ButtonVariant, string> = {
  // White on the solid accent, which is deeper than the accent in dark mode so the
  // text passes AA (white on the dark-theme accent itself is only 3.2:1).
  primary: "bg-accent-solid text-on-accent hover:bg-accent-solid-hover disabled:opacity-50",
  secondary: "border border-border bg-surface text-text-primary hover:bg-bg-tertiary disabled:opacity-50",
  ghost: "text-text-secondary hover:bg-bg-tertiary hover:text-text-primary disabled:opacity-50",
  // For the final confirmation of a destructive action, e.g. inside a dialog.
  danger: "bg-error text-bg-primary hover:opacity-90 disabled:opacity-50",
  // For a destructive action's entry point on a page. Disabled, it fades less than the
  // others: the error color at half opacity is about 1.9:1 on the dark surface, 70% is about 3.4:1.
  "danger-outline": "border border-error text-error hover:bg-bg-tertiary disabled:opacity-70",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-sm pointer-coarse:h-11",
  md: "h-10 px-4 text-sm pointer-coarse:h-11",
  // For the landing page's calls to action.
  lg: "h-11 px-5 text-base",
};

/** Button classes, for links and other elements that should look like a button. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export type ButtonProps = React.ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}

type IconButtonVariant = Exclude<ButtonVariant, "danger" | "danger-outline">;

/**
 * Icon-only button classes, for links that show just an icon. Give the link an
 * `aria-label` and `title`, as IconButton does. "md" matches a default button's height.
 */
export function iconButtonStyles({
  variant = "ghost",
  size = "sm",
  className,
}: { variant?: IconButtonVariant; size?: "sm" | "md"; className?: string } = {}) {
  return cn(base, variants[variant], size === "md" ? "size-10" : "size-9", "pointer-coarse:size-11", className);
}

export type IconButtonProps = Omit<React.ComponentProps<"button">, "aria-label"> & {
  /** Accessible name. Required because the button shows only an icon. */
  label: string;
  variant?: IconButtonVariant;
  size?: "sm" | "md";
};

export function IconButton({
  label,
  variant = "ghost",
  size = "sm",
  className,
  type = "button",
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={iconButtonStyles({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}
