"use client";

import { useState } from "react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";
import { openDemo } from "@/lib/auth/actions";
import { APP_TAG } from "@/lib/auth/app-tag";
import { captchaTokenFrom } from "@/lib/auth/captcha";
import { useCaptcha } from "./use-captcha";

type GuestButtonProps = Omit<ButtonProps, "type"> & {
  /**
   * Start the demo as soon as the page is ready (the shareable /guest link).
   * The link's `?group=` (a `DEMO_GROUPS` key) picks the sample group it opens in.
   */
  autoStart?: boolean;
};

/**
 * "Try as Guest" as a form, not a link, so prefetching and crawlers never
 * create guest sessions. The anonymous sign-in runs here, in the browser:
 * Supabase limits guests per IP address, and from a server action every
 * visitor would share the server's. The server then adds the sample groups.
 */
export function GuestButton({ children = "Try as Guest", autoStart = false, ...props }: GuestButtonProps) {
  const router = useRouter();
  const [attempts, setAttempts] = useState(0);
  const { attach, onSubmit, field: captchaField, waiting } = useCaptcha({ autoSubmit: autoStart, resetKey: attempts });

  async function start(formData: FormData) {
    // Read when submitted, not in render, so the /guest page stays static.
    const group = autoStart ? (new URLSearchParams(window.location.search).get("group") ?? undefined) : undefined;
    try {
      // Redirects to the app when there's a session to resume, or once the demo is ready.
      await openDemo(group);
      const problem = await signInAsGuest(captchaTokenFrom(formData));
      if (!problem) {
        await openDemo(group);
        return;
      }
      router.push(`/sign-in?error=${problem}`);
    } catch (error) {
      unstable_rethrow(error);
      console.error(error);
      router.push("/sign-in?error=guest-unavailable");
    }
    // A Turnstile token works once, so a retry needs a new one.
    setAttempts((count) => count + 1);
  }

  return (
    <form ref={attach} action={start} onSubmit={onSubmit} className="flex flex-col gap-3">
      <Pending waiting={waiting} {...props}>
        {children}
      </Pending>
      {captchaField}
    </form>
  );
}

/** Starts an anonymous session, saved in the same cookies the server reads. Returns the sign-in page's error key if it fails. */
async function signInAsGuest(captchaToken: string | undefined): Promise<"guest-limit" | "guest-unavailable" | null> {
  // Loaded on demand, so the landing page doesn't carry the Supabase client.
  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  const { error } = await supabase.auth.signInAnonymously({ options: { captchaToken, data: APP_TAG } });
  // The server refreshes sessions (proxy.ts); two refreshers could trip over each other.
  await supabase.auth.stopAutoRefresh();
  if (!error) return null;
  console.error(error);
  return error.code === "over_request_rate_limit" ? "guest-limit" : "guest-unavailable";
}

function Pending({ children, waiting, ...props }: Omit<ButtonProps, "type"> & { waiting: boolean }) {
  const { pending } = useFormStatus();
  const busy = pending || waiting;
  return (
    <Button type="submit" disabled={busy} {...props}>
      {busy ? "Setting up the demo…" : children}
    </Button>
  );
}
