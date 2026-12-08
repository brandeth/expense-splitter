import "server-only";
import { getSampleGroups } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/server";
import { isDeadSession } from "./auth";
import { importGroups } from "./groups";

/**
 * Starts the guest demo: an anonymous Supabase session seeded with the five
 * sample groups. Anyone already signed in (account or guest) keeps their
 * session and data. Guests are deleted after 24 hours (see the
 * schedule_guest_cleanup migration).
 */
export async function startGuestSession(): Promise<void> {
  const supabase = await createClient();
  const { data: existing } = await supabase.auth.getClaims();
  if (existing?.claims) {
    // A guest deleted by the 24-hour cleanup can still hold a validly signed
    // token. Drop that dead session and start a fresh demo instead of resuming nothing.
    if (!(await isDeadSession(supabase))) return;
    await supabase.auth.signOut({ scope: "local" });
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) {
    throw new Error(`Couldn't start the guest demo: ${error?.message ?? "no user returned"}`);
  }

  await importGroups(supabase, data.user.id, getSampleGroups());
}
