import { expect, it } from "vitest";
import { formatActualDates, formatDate } from "./dateFormatter";

it("shows a date range only when both actual dates are known", () => {
  const start = "2026-12-25";
  const end = "2026-12-31";
  expect(formatActualDates()).toBe("Not started");
  expect(formatActualDates(start, null)).toBe("Started " + formatDate(start));
  expect(formatActualDates(null, end)).toBe("Completed " + formatDate(end));
  expect(formatActualDates(start, end)).toBe(
    formatDate(start) + " to " + formatDate(end),
  );
});
