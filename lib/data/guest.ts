import "server-only";
import { cookies } from "next/headers";
import { APP_TAG } from "@/lib/auth/app-tag";
import { DEMO_NUDGE_COOKIE, DEMO_NUDGE_MAX_AGE } from "@/lib/guest-nudge";
import { getSampleGroups } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/server";
import { isDeadSession, type CurrentUser } from "./auth";
import { importGroups } from "./groups";

/**
 * Starts the guest demo: an anonymous Supabase session seeded with the five
 * sample groups. Anyone already signed in (account or guest) keeps their
 * session and data. Guests are deleted after 24 hours (see the
 * schedule_guest_cleanup migration). `captchaToken` is the Turnstile token,
 * required once the hosted project turns CAPTCHA protection on.
 */
export async function startGuestSession(captchaToken?: string): Promise<void> {
  const supabase = await createClient();
  const { data: existing } = await supabase.auth.getClaims();
  if (existing?.claims) {
    // A guest deleted by the 24-hour cleanup can still hold a validly signed
    // token. Drop that dead session and start a fresh demo instead of resuming nothing.
    if (!(await isDeadSession(supabase))) return;
    await supabase.auth.signOut({ scope: "local" });
  }

  const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken, data: APP_TAG } });
  if (error || !data.user) {
    throw new Error(`Couldn't start the guest demo: ${error?.message ?? "no user returned"}`);
  }

  await importGroups(supabase, data.user.id, getSampleGroups());
  // A new demo gets its own one-time prompt.
  (await cookies()).delete(DEMO_NUDGE_COOKIE);
}

/**
 * Call after a guest saves a change (an expense, a payment, a group): the
 * first one queues the gentle "keep your changes" prompt. Accounts are ignored.
 */
export async function noteGuestChange(user: CurrentUser): Promise<void> {
  if (!user.isGuest) return;
  const jar = await cookies();
  if (jar.has(DEMO_NUDGE_COOKIE)) return;
  jar.set(DEMO_NUDGE_COOKIE, "pending", { path: "/", maxAge: DEMO_NUDGE_MAX_AGE, sameSite: "lax" });
}
