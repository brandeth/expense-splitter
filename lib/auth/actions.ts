"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AuthError } from "@supabase/supabase-js";
import { demoLandingPath, prepareDemo } from "@/lib/data/guest";
import { DEMO_NUDGE_COOKIE } from "@/lib/guest-nudge";
import { siteUrl } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { APP_TAG } from "./app-tag";
import { captchaTokenFrom } from "./captcha";
import { safeNextPath } from "./redirect";
import {
  textField,
  validateDisplayName,
  validateEmail,
  validateNewPassword,
  type FieldErrors,
} from "./validation";

export type AuthFormState = {
  /** Problem with the whole form, shown above the fields. */
  error?: string;
  fieldErrors?: FieldErrors;
  /** Success message for flows that end in "check your email". */
  message?: string;
  /** Values to put back in the fields (never the password). */
  values?: { email?: string; displayName?: string };
};

function friendlyError(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don't match an account.";
    case "email_not_confirmed":
      return "Confirm your email address first: check your inbox for the link.";
    case "user_already_exists":
    case "email_exists":
      return "There's already an account with this email. Sign in instead.";
    case "weak_password":
      return "Choose a stronger password.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Wait a minute and try again.";
    case "same_password":
      return "Choose a password you haven't used here before.";
    case "captcha_failed":
      return "We couldn't confirm you're not a bot. Please try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

/** Errors that mean the session's user no longer exists. */
const GONE_SESSION_CODES = new Set(["user_not_found", "session_not_found", "bad_jwt", "no_authorization"]);

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = textField(formData, "email");
  const password = formData.get("password");
  const values = { email };

  const fieldErrors: FieldErrors = {
    email: validateEmail(email),
    password: typeof password === "string" && password ? undefined : "Enter your password.",
  };
  if (fieldErrors.email || fieldErrors.password) return { fieldErrors, values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: password as string,
    options: { captchaToken: captchaTokenFrom(formData) },
  });
  if (error) return { error: friendlyError(error), values };

  // Drop anything the client router cached for the previous session.
  revalidatePath("/", "layout");
  redirect(safeNextPath(formData.get("next")));
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const displayName = textField(formData, "displayName");
  const email = textField(formData, "email");
  const password = formData.get("password");
  const values = { email, displayName };

  const fieldErrors: FieldErrors = {
    displayName: validateDisplayName(displayName),
    email: validateEmail(email),
    password: validateNewPassword(typeof password === "string" ? password : ""),
  };
  if (fieldErrors.displayName || fieldErrors.email || fieldErrors.password) return { fieldErrors, values };

  const supabase = await createClient();

  // A guest keeps the demo: the anonymous user gets an email and password, so
  // its groups and changes stay, and the 24-hour cleanup (anonymous users only) skips it.
  const { data: current } = await supabase.auth.getClaims();
  if (current?.claims.is_anonymous === true) {
    const { data: kept, error: keepError } = await supabase.auth.updateUser(
      { email, password: password as string, data: { display_name: displayName } },
      { emailRedirectTo: `${siteUrl()}/auth/confirm?next=/groups` },
    );
    if (!keepError) {
      // With email confirmation on, the demo becomes an account once the link is clicked.
      if (kept.user.is_anonymous) {
        return {
          message: `We sent a confirmation link to ${email}. Open it to finish creating your account; your demo groups come with you.`,
        };
      }
      // The access token still says "anonymous" until it's reissued.
      await supabase.auth.refreshSession();
      // Tells the app to confirm it once (see GuestNudge).
      (await cookies()).set(DEMO_NUDGE_COOKIE, "kept", { path: "/", maxAge: 60, sameSite: "lax" });
      revalidatePath("/", "layout");
      redirect("/groups");
    }
    // A guest removed by the cleanup can still hold a signed token: start a plain account instead.
    if (!GONE_SESSION_CODES.has(keepError.code ?? "")) return { error: friendlyError(keepError), values };
    await supabase.auth.signOut({ scope: "local" });
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password: password as string,
    options: {
      data: { display_name: displayName, ...APP_TAG },
      emailRedirectTo: `${siteUrl()}/auth/confirm?next=/groups`,
      captchaToken: captchaTokenFrom(formData),
    },
  });
  if (error) return { error: friendlyError(error), values };

  // With email confirmation on, there's no session until the link is clicked.
  if (!data.session) {
    return { message: `We sent a confirmation link to ${email}. Open it to finish creating your account.` };
  }
  revalidatePath("/", "layout");
  redirect("/groups");
}

export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = textField(formData, "email");
  const emailError = validateEmail(email);
  if (emailError) return { fieldErrors: { email: emailError }, values: { email } };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/confirm?next=/reset-password`,
    captchaToken: captchaTokenFrom(formData),
  });
  if (error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit") {
    return { error: friendlyError(error), values: { email } };
  }

  // Same answer whether or not the account exists, so this can't be used to find accounts.
  return { message: `If there's an account for ${email}, we've sent it a link to reset the password.` };
}

export async function updatePassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = formData.get("password");
  const passwordError = validateNewPassword(typeof password === "string" ? password : "");
  if (passwordError) return { fieldErrors: { password: passwordError } };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: password as string });
  if (error) {
    if (error.code === "session_not_found" || error.code === "no_authorization") {
      return { error: "This reset link has expired. Ask for a new one." };
    }
    return { error: friendlyError(error) };
  }

  redirect("/groups");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  (await cookies()).delete(DEMO_NUDGE_COOKIE);
  revalidatePath("/", "layout");
  redirect("/");
}

/**
 * Opens the demo for the current session, or answers `ready: false` when there
 * isn't one. The browser then signs in anonymously and calls this again.
 * `group` is a `DEMO_GROUPS` key from a landing card: the demo then opens in
 * that sample group. It comes from the browser, so it's only matched, never trusted.
 */
export async function openDemo(group?: string): Promise<{ ready: false }> {
  let ready: boolean;
  try {
    ready = await prepareDemo();
  } catch (error) {
    console.error(error);
    redirect("/sign-in?error=guest-unavailable");
  }
  if (!ready) return { ready: false };
  revalidatePath("/", "layout");
  redirect(await demoLandingPath(group));
}
