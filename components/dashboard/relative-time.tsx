import { formatFullDate, formatRelativeDate } from "@/lib/format/date";

/** "Yesterday" / "Mar 27, 2024", with the full date on hover and in the markup. */
export function RelativeTime({ iso, now, className }: { iso: string; now: number; className?: string }) {
  return (
    <time dateTime={iso} title={formatFullDate(iso)} className={className}>
      {formatRelativeDate(iso, now)}
    </time>
  );
}
