"use client";

import { LoadError } from "@/components/shell/load-error";

/** A page in the app that failed to load: the message replaces the page, and the sidebar stays. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  return <LoadError error={error} retry={retry} />;
}
