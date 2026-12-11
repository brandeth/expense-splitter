import type { Metadata } from "next";
import { GuestButton } from "@/components/auth/guest-button";
import { AuthHeading } from "../auth-heading";

export const metadata: Metadata = {
  title: "Try the demo",
  robots: { index: false, follow: false },
};

/**
 * Shareable entry to the demo (the challenge's live URL). The page itself is
 * static and starts nothing: once it's loaded, it posts "Try as Guest" with
 * the bot check's token, so link previews and prefetches never create guests.
 */
export default function GuestPage() {
  return (
    <>
      <AuthHeading title="Opening the demo">
        Five sample groups with real-looking numbers, yours to change. No email needed.
      </AuthHeading>
      <GuestButton autoStart className="w-full">
        Start the demo
      </GuestButton>
    </>
  );
}
