"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";
import { tryAsGuest } from "@/lib/auth/actions";
import { useCaptcha } from "./use-captcha";

type GuestButtonProps = Omit<ButtonProps, "type"> & {
  /** Start the demo as soon as the page is ready (the shareable /guest link). */
  autoStart?: boolean;
};

/**
 * "Try as Guest" as a form post, not a link, so prefetching and crawlers never
 * create guest sessions. It carries the Turnstile token when bot protection is on.
 */
export function GuestButton({ children = "Try as Guest", autoStart = false, ...props }: GuestButtonProps) {
  const { attach, onSubmit, field: captchaField, waiting } = useCaptcha({ autoSubmit: autoStart });

  return (
    <form ref={attach} action={tryAsGuest} onSubmit={onSubmit} className="flex flex-col gap-3">
      <Pending waiting={waiting} {...props}>
        {children}
      </Pending>
      {captchaField}
    </form>
  );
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
