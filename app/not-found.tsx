import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { StandaloneStatus, StatusMessage } from "@/components/shell/status-message";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** An address that matches no page. */
export default function NotFound() {
  return (
    <StandaloneStatus>
      <StatusMessage
        icon={SearchX}
        title="Page not found"
        actions={
          <>
            <Link href="/" className={buttonStyles({ variant: "primary" })}>
              Go to the home page
            </Link>
            <Link href="/groups" className={buttonStyles({ variant: "secondary" })}>
              Your groups
            </Link>
          </>
        }
      >
        <p>There&apos;s no page at this address. Check the link, or start from the home page.</p>
      </StatusMessage>
    </StandaloneStatus>
  );
}
