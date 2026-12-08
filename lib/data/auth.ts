import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string | null;
  displayName: string;
  /** Anonymous guest session (the demo), not an account. */
  isGuest: boolean;
};

/**
 * The signed-in user (account or guest), or null. Verifies the session token
 * with getClaims rather than trusting the cookie. Deduplicated per request.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data) return null;

  const { claims } = data;
  const email = typeof claims.email === "string" && claims.email ? claims.email : null;
  const metaName = claims.user_metadata?.display_name;
  const isGuest = claims.is_anonymous === true;

  return {
    id: claims.sub,
    email,
    isGuest,
    displayName:
      typeof metaName === "string" && metaName.trim() ? metaName.trim() : (email?.split("@")[0] ?? (isGuest ? "Guest" : "You")),
  };
});

/** The signed-in user, or a redirect to sign in. */
export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  return user;
}

type ServerClient = Awaited<ReturnType<typeof createClient>>;

// What Supabase Auth answers for a token whose user or session was deleted.
const DEAD_SESSION_CODES = new Set(["user_not_found", "session_not_found"]);

/**
 * True when the session's token is still validly signed but its user or
 * session no longer exists: the 24-hour guest cleanup, or a local
 * `db:reset`. getClaims only checks the signature, so it can't tell; this
 * asks the Auth server. Network errors don't count as dead.
 */
export async function isDeadSession(supabase: ServerClient): Promise<boolean> {
  const { error } = await supabase.auth.getUser();
  return Boolean(error?.code && DEAD_SESSION_CODES.has(error.code));
}

/**
 * For server actions that write: the signed-in user, after confirming their
 * account still exists. A dead session is signed out on this device and sent
 * to sign in with an explanation, instead of failing on a foreign key.
 */
export async function requireLiveUser(next?: string): Promise<CurrentUser> {
  const user = await requireUser(next);
  const supabase = await createClient();
  if (await isDeadSession(supabase)) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/sign-in?error=session-ended");
  }
  return user;
}
