"use client";

import { useEffect, useRef } from "react";
import { useToast } from "@/components/ui/toast";
import { DEMO_NUDGE_COOKIE, DEMO_NUDGE_MAX_AGE } from "@/lib/guest-nudge";

/**
 * Shows the guest prompt ("prompt") or the kept-demo confirmation ("kept")
 * once, then updates the cookie so it doesn't come back.
 */
export function GuestNudgeToast({ kind }: { kind: "prompt" | "kept" }) {
  const toast = useToast();
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    // Shown right away: this component unmounts on the next refresh, which
    // would cancel a delayed toast. It still lands after a save's own confirmation.
    if (kind === "kept") {
      document.cookie = `${DEMO_NUDGE_COOKIE}=; path=/; max-age=0; samesite=lax`;
      toast({ tone: "success", title: "Account created", description: "Your demo groups and changes are yours to keep." });
      return;
    }
    document.cookie = `${DEMO_NUDGE_COOKIE}=shown; path=/; max-age=${DEMO_NUDGE_MAX_AGE}; samesite=lax`;
    toast({
      title: "Want to keep this?",
      description: "The demo resets after a day. With an account, your groups and changes stay.",
      action: { label: "Create an account", href: "/sign-up" },
    });
  }, [kind, toast]);

  return null;
}
