import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/data/auth";
import { DEMO_NUDGE_COOKIE } from "@/lib/guest-nudge";
import { GuestNudgeToast } from "./guest-nudge-toast";

/**
 * After a guest's first saved change, one gentle toast offering to keep it;
 * after keeping the demo as an account, one confirmation.
 * Render inside <Suspense>: it reads the session and a cookie.
 */
export async function GuestNudge() {
  const [user, jar] = await Promise.all([getCurrentUser(), cookies()]);
  const state = jar.get(DEMO_NUDGE_COOKIE)?.value;
  if (user?.isGuest && state === "pending") return <GuestNudgeToast kind="prompt" />;
  if (user && !user.isGuest && state === "kept") return <GuestNudgeToast kind="kept" />;
  return null;
}
