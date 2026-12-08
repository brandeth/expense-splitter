/**
 * Where to send the user after signing in. Only same-site paths are allowed,
 * so a crafted `?next=` can't redirect to another site.
 */
export function safeNextPath(next: unknown, fallback = "/groups"): string {
  if (typeof next !== "string" || !next.startsWith("/")) return fallback;
  // "//evil.com" and "/\evil.com" are protocol-relative in browsers.
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  try {
    const url = new URL(next, "http://local.invalid");
    if (url.origin !== "http://local.invalid") return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
