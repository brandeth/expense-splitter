"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";
import { tryAsGuest } from "@/lib/auth/actions";

/**
 * "Try as Guest" as a form post, not a link, so prefetching and crawlers never
 * create guest sessions.
 */
export function GuestButton({ children = "Try as Guest", ...props }: Omit<ButtonProps, "type">) {
  return (
    <form action={tryAsGuest}>
      <Pending {...props}>{children}</Pending>
    </form>
  );
}

function Pending({ children, ...props }: Omit<ButtonProps, "type">) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? "Setting up the demo…" : children}
    </Button>
  );
}
