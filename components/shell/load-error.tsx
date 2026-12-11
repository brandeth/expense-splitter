"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { CloudOff, TriangleAlert } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "./status-message";

/**
 * What an error boundary shows when a page couldn't load: whether it looks like the connection
 * (temporary, so "Try again" is the answer) or the server, with a way back. Nothing was lost:
 * a failed page load never changes data.
 */
export function LoadError({
  error,
  retry,
  backHref = "/groups",
  backLabel = "Back to your groups",
}: {
  error: unknown;
  retry: () => void;
  backHref?: "/groups" | "/";
  backLabel?: string;
}) {
  const [offline, setOffline] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, [error]);

  // Server errors arrive with a digest that matches the server's log; client ones don't.
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : undefined;

  return (
    <StatusMessage
      icon={offline ? CloudOff : TriangleAlert}
      tone="error"
      title={offline ? "You're offline" : "This page didn't load"}
      reference={offline ? undefined : digest}
      actions={
        <>
          <Button variant="primary" disabled={pending} onClick={() => startTransition(() => retry())}>
            {pending ? "Trying again…" : "Try again"}
          </Button>
          <Link href={backHref} className={buttonStyles({ variant: "secondary" })}>
            {backLabel}
          </Link>
        </>
      }
    >
      {/* role="alert" so it's announced even though focus stays where it was. */}
      <p role="alert">
        {offline
          ? "We can't reach the server without a connection. Your data is safe; reconnect and try again."
          : "We couldn't load this just now. It's usually temporary, and nothing you saved was lost."}
      </p>
    </StatusMessage>
  );
}
