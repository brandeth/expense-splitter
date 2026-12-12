import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { DB_SCHEMA, supabasePublishableKey, supabaseUrl } from "./env";

/** Supabase client for Client Components, acting as the signed-in user. */
export function createClient() {
  return createBrowserClient<Database>(supabaseUrl(), supabasePublishableKey(), { db: { schema: DB_SCHEMA } });
}
