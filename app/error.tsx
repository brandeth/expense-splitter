"use client";

import { LoadError } from "@/components/shell/load-error";
import { StandaloneStatus } from "@/components/shell/status-message";

/** A page outside the app (landing, sign-in) or the app's own frame failed to load. */
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <StandaloneStatus>
      <LoadError error={error} retry={retry} backHref="/" backLabel="Go to the home page" />
    </StandaloneStatus>
  );
}
