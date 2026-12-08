/**
 * Date display. Dates are shown in UTC so the server and every visitor see
 * the same day for the same expense (they're stored as UTC timestamps).
 */

const LOCALE = "en-US";
const TIME_ZONE = "UTC";

const shortDate = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", timeZone: TIME_ZONE });
const shortDateWithYear = new Intl.DateTimeFormat(LOCALE, {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const fullDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: "long", timeZone: TIME_ZONE });

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function utcDay(time: number) {
  return Math.floor(time / DAY);
}

/**
 * "just now", "5 min ago", "3 hr ago", "Yesterday", "4 days ago", then
 * "Mar 27" this year and "Mar 27, 2024" before that.
 */
export function formatRelativeDate(iso: string, now: number): string {
  const time = Date.parse(iso);
  const diff = now - time;
  if (diff >= 0 && diff < MINUTE) return "just now";
  if (diff >= 0 && diff < HOUR) return `${Math.floor(diff / MINUTE)} min ago`;
  if (diff >= 0 && diff < DAY && utcDay(time) === utcDay(now)) return `${Math.floor(diff / HOUR)} hr ago`;

  const days = utcDay(now) - utcDay(time);
  if (days === 1) return "Yesterday";
  if (days > 1 && days < 7) return `${days} days ago`;

  const sameYear = new Date(time).getUTCFullYear() === new Date(now).getUTCFullYear();
  return (sameYear ? shortDate : shortDateWithYear).format(time);
}

/** "March 27, 2024", for titles and detail views. */
export function formatFullDate(iso: string): string {
  return fullDate.format(Date.parse(iso));
}

/** "Mar 27, 2024". */
export function formatShortDate(iso: string): string {
  return shortDateWithYear.format(Date.parse(iso));
}
