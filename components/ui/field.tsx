import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-md border border-border bg-surface px-3 text-base text-text-primary transition-colors " +
  "placeholder:text-text-tertiary hover:border-text-tertiary focus-visible:border-accent " +
  "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-error h-10 pointer-coarse:h-11";

type FieldProps = {
  label: string;
  /** Helper text under the control. */
  hint?: string;
  /** Error message. Marks the control invalid and is announced with it. */
  error?: string;
  className?: string;
  /**
   * Classes for the label, e.g. "sm:sr-only" where a column header already
   * shows it. The label always stays the control's accessible name.
   */
  labelClassName?: string;
};

/** Shared label, hint and error wiring for a form control. */
function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  className,
  labelClassName,
  children,
}: FieldProps & { id: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className={cn("text-sm font-medium text-text-primary", labelClassName)}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-error">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-text-tertiary">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export type TextFieldProps = FieldProps & Omit<React.ComponentProps<"input">, "className">;

/** Labelled text input. Always has a visible label (never placeholder-only). */
export function TextField({ label, hint, error, className, labelClassName, id: idProp, required, ...props }: TextFieldProps) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className} labelClassName={labelClassName}>
      <input
        id={id}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={control}
        {...props}
      />
    </FieldShell>
  );
}

export type SelectFieldProps = FieldProps & Omit<React.ComponentProps<"select">, "className">;

/** Labelled native select, styled to match the inputs. */
export function SelectField({
  label,
  hint,
  error,
  className,
  labelClassName,
  id: idProp,
  required,
  children,
  ...props
}: SelectFieldProps) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className} labelClassName={labelClassName}>
      <div className="relative">
        <select
          id={id}
          required={required}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(control, "appearance-none pr-9")}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-text-tertiary"
        />
      </div>
    </FieldShell>
  );
}

export type TextAreaFieldProps = FieldProps & Omit<React.ComponentProps<"textarea">, "className">;

/** Labelled multi-line input, for notes and descriptions. */
export function TextAreaField({
  label,
  hint,
  error,
  className,
  labelClassName,
  id: idProp,
  required,
  rows = 3,
  ...props
}: TextAreaFieldProps) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className} labelClassName={labelClassName}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "h-auto resize-y py-2 pointer-coarse:h-auto")}
        {...props}
      />
    </FieldShell>
  );
}
