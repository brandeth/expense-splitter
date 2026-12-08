import { NextResponse, type NextRequest } from "next/server";
import { startGuestSession } from "@/lib/data/guest";

/**
 * Shareable entry to the demo (the challenge's live URL): starts a guest
 * session seeded with the sample groups and opens it. Prefetches never start
 * a session.
 */
export async function GET(request: NextRequest) {
  const isPrefetch =
    request.headers.has("next-router-prefetch") ||
    request.headers.get("purpose") === "prefetch" ||
    request.headers.get("sec-purpose")?.includes("prefetch");

  if (!isPrefetch) {
    try {
      await startGuestSession();
    } catch (error) {
      console.error(error);
      return NextResponse.redirect(new URL("/sign-in?error=guest-unavailable", request.url));
    }
  }
  return NextResponse.redirect(new URL("/groups", request.url));
}
