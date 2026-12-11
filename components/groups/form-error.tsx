import { CircleAlert } from "lucide-react";

/**
 * A form-level error, announced when it appears. Focusable, so
 * `useFocusFirstError` can move focus here when no single field is to blame.
 */
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" tabIndex={-1} data-form-error className="flex items-start gap-2 rounded-md border border-error px-3 py-2.5 text-sm text-error">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}
