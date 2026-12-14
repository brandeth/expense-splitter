import "server-only";
import { cookies } from "next/headers";
import { demoGroupName } from "@/lib/domain/demo-groups";
import { DEMO_NUDGE_COOKIE, DEMO_NUDGE_MAX_AGE } from "@/lib/guest-nudge";
import { getSampleGroups } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/server";
import { isDeadSession, type CurrentUser } from "./auth";
import { importGroups } from "./groups";

/**
 * Gets the demo ready for whoever is signed in, or returns false when nobody
 * is, so the browser can start an anonymous session first (see GuestButton).
 * A guest without groups gets the five samples, which also repairs a demo
 * whose first copy failed. Accounts, and guests with groups, keep what they
 * have. Guests are deleted after 24 hours (delete_expired_guests).
 */
export async function prepareDemo(): Promise<boolean> {
  const supabase = await createClient();
  const { data: existing } = await supabase.auth.getClaims();
  if (!existing?.claims) return false;
  // A guest deleted by the 24-hour cleanup can still hold a validly signed
  // token. Drop that dead session so a fresh demo can start.
  if (await isDeadSession(supabase)) {
    await supabase.auth.signOut({ scope: "local" });
    return false;
  }
  if (existing.claims.is_anonymous !== true) return true;

  const { data: groups, error } = await supabase.from("groups").select("id").limit(1);
  if (error) throw new Error(`Couldn't open the guest demo: ${error.message}`);
  if (groups.length > 0) return true;

  await importGroups(supabase, existing.claims.sub, getSampleGroups());
  // A new demo gets its own one-time prompt.
  (await cookies()).delete(DEMO_NUDGE_COOKIE);
  return true;
}

/**
 * Where the demo opens: the sample group a landing card asked for (its
 * `DEMO_GROUPS` key), when this user has a group by that name, else the
 * overview. The oldest match wins, which is the demo's own copy. A guest who
 * renamed or deleted it, or an account without it, lands on the overview.
 */
export async function demoLandingPath(group: unknown): Promise<string> {
  const name = demoGroupName(group);
  if (!name) return "/groups";
  const supabase = await createClient();
  const { data, error } = await supabase.from("groups").select("id").eq("name", name).order("created_at").limit(1);
  if (error) console.error(error);
  const [match] = data ?? [];
  return match ? `/groups/${match.id}` : "/groups";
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
