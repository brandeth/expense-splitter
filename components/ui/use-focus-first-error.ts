"use client";

import { useEffect, type RefObject } from "react";

/**
 * After a failed submit, moves focus to the first field marked invalid, or to
 * the form's error message when no single field is to blame. Without this,
 * focus is lost: the submit button is disabled while the action runs, and the
 * browser drops focus to the page.
 *
 * Pass the action's result, so it runs once per result, and whether that
 * result failed. The error message must render `FormError` (focusable, marked
 * `data-form-error`).
 */
export function useFocusFirstError(form: RefObject<HTMLElement | null>, result: unknown, failed: boolean) {
  useEffect(() => {
    if (!failed) return;
    const root = form.current;
    if (!root) return;
    const target =
      root.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]') ??
      root.querySelector<HTMLElement>("[data-form-error]");
    target?.focus();
  }, [form, result, failed]);
}
