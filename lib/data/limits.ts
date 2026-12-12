/** What the database raises when a storage limit is reached (the abuse_limits migration). */
const LIMIT_REACHED = "XL001";

/**
 * The message for a write that hit a storage limit, or null for any other
 * error. The database writes it for the user, so each limit and its wording
 * live in one place.
 */
export function limitMessage(error: { code?: string; message: string }): string | null {
  return error.code === LIMIT_REACHED ? error.message : null;
}
