import { describe, expect, it } from "vitest";
import { formatFullDate, formatRelativeDate, formatShortDate } from "./date";

const now = Date.parse("2026-12-08T15:00:00Z");

describe("formatRelativeDate", () => {
  it("uses relative wording for the last week", () => {
    expect(formatRelativeDate("2026-12-08T14:59:30Z", now)).toBe("just now");
    expect(formatRelativeDate("2026-12-08T14:10:00Z", now)).toBe("50 min ago");
    expect(formatRelativeDate("2026-12-08T09:00:00Z", now)).toBe("6 hr ago");
    expect(formatRelativeDate("2026-12-07T23:00:00Z", now)).toBe("Yesterday");
    expect(formatRelativeDate("2026-12-04T10:00:00Z", now)).toBe("4 days ago");
  });

  it("falls back to a date, with the year only when it differs", () => {
    expect(formatRelativeDate("2026-11-20T10:00:00Z", now)).toBe("Nov 20");
    expect(formatRelativeDate("2024-03-27T09:00:00Z", now)).toBe("Mar 27, 2024");
  });

  it("shows future dates as dates", () => {
    expect(formatRelativeDate("2026-12-20T10:00:00Z", now)).toBe("Dec 20");
  });
});

describe("formatFullDate / formatShortDate", () => {
  it("formats in UTC", () => {
    expect(formatFullDate("2024-03-27T23:30:00Z")).toBe("March 27, 2024");
    expect(formatShortDate("2024-01-01T00:00:00Z")).toBe("Jan 1, 2024");
  });
});
