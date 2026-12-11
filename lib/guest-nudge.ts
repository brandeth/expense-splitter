/**
 * The one-time "keep your changes" prompt for guests. A guest's first saved
 * change sets this cookie to "pending"; the app shows the prompt once and sets
 * it to "shown". Starting a new demo or leaving it clears the cookie. Keeping
 * the demo as an account sets it to "kept", for a one-time confirmation.
 */
export const DEMO_NUDGE_COOKIE = "demo-nudge";

/** The demo lasts a day, and so does the cookie. */
export const DEMO_NUDGE_MAX_AGE = 60 * 60 * 24;
