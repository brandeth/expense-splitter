/**
 * Cloudflare Turnstile bot check for sign-ins. The site key is public; the
 * secret lives only in Supabase (Authentication > Attack Protection), which
 * verifies the token on every sign-in, sign-up, guest start and reset email.
 * With no site key (local development), the check is skipped.
 */
export const TURNSTILE_SITE_KEY: string | undefined =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || undefined;

/** Form field that carries the Turnstile token to the server action. */
export const CAPTCHA_FIELD = "captchaToken";

/** The Turnstile token a form posted, if any. */
export function captchaTokenFrom(formData: FormData): string | undefined {
  const token = formData.get(CAPTCHA_FIELD);
  return typeof token === "string" && token.trim() !== "" ? token.trim() : undefined;
}
