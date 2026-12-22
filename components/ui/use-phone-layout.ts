"use client";

import { useSyncExternalStore } from "react";

/** Below Tailwind's `md`, the same width `max-md:` and `md:` switch at. */
const PHONE = "(width < 48rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Which layout to render when phones get different controls, not just different
 * CSS. The server can't know the width, so it says "both": render the two
 * layouts wrapped in `md:hidden` and `max-md:hidden`, and nothing flashes. Once
 * hydrated only the matching one stays mounted, so fields post once.
 *
 * While both are mounted they share one form: give radio groups different names
 * in each, or the browser keeps only the last one checked.
 */
export function usePhoneLayout(): "both" | "phone" | "wide" {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(PHONE).matches ? "phone" : "wide"),
    () => "both",
  );
}
