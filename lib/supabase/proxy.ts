import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { DB_SCHEMA, supabasePublishableKey, supabaseUrl } from "./env";

/** Routes that need a session (an account or a guest). */
const PROTECTED_PREFIXES = ["/groups", "/reset-password"];
/** Routes a signed-in account has no use for. Guests may still open them. */
const SIGNED_OUT_ONLY = ["/sign-in", "/sign-up"];

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Refreshes the Supabase session cookie on every request and guards routes.
 * Pages and actions still check the user themselves: this is the first line,
 * not the only one.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(supabaseUrl(), supabasePublishableKey(), {
    db: { schema: DB_SCHEMA },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  // Don't put code between createServerClient and getClaims: getClaims is what
  // refreshes an expired session.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const { pathname, search } = request.nextUrl;

  if (!claims && matches(pathname, PROTECTED_PREFIXES)) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = "";
    if (pathname !== "/reset-password") url.searchParams.set("next", `${pathname}${search}`);
    return redirectWithCookies(url, response);
  }

  if (claims && !claims.is_anonymous && matches(pathname, SIGNED_OUT_ONLY)) {
    const url = request.nextUrl.clone();
    url.pathname = "/groups";
    url.search = "";
    return redirectWithCookies(url, response);
  }

  return response;
}

/** A redirect that keeps any refreshed session cookies and cache headers. */
function redirectWithCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(header);
    if (value) redirect.headers.set(header, value);
  }
  return redirect;
}
