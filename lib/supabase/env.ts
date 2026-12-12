/**
 * Public Supabase settings. Both are safe in the browser: Row Level Security
 * protects the data. The secret key is never read here.
 */
export function supabaseUrl(): string {
  return required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function supabasePublishableKey(): string {
  return required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

/** Base URL for links in auth emails. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

// `process.env.NAME` must be written out in full above so Next.js can inline
// NEXT_PUBLIC_* values into the browser bundle.
function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing ${name}. Copy .env.example to .env.local and fill it in (see README).`);
  }
  return value;
}

/**
 * The Postgres schema this app's tables and functions live in. The hosted
 * project is shared with other apps, each in its own schema, and this one must
 * be listed under Exposed schemas in the Data API settings.
 */
export const DB_SCHEMA = "expense_splitter";
