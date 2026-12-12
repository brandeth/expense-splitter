/**
 * Saved in the metadata of everyone who signs up here, guests included. The
 * hosted Supabase project shares one user list between several apps, so the
 * database uses this to create profiles for, and clean up guests of, this app
 * only. The same value is in the initial_schema migration. It's a label, not a
 * permission: users can edit their own metadata, so never use it for access.
 */
export const APP_TAG = { app: "expense-splitter" } as const;
