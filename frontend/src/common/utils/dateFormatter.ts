import { parseISO } from "date-fns";

export function formatDateTimeShort(date?: string | null) {
  if (!date) return "—";

  const timestamp = new Date(date);
  if (Number.isNaN(timestamp.getTime())) return "—";
  return timestamp.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(date?: string | null) {
  if (!date) return "—";

  return parseISO(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function displayDate(date?: string | null, fallback = "Not set") {
  return date ? formatDate(date) : fallback;
}

export function formatActualDates(start?: string | null, end?: string | null) {
  if (start && end) return `${formatDate(start)} to ${formatDate(end)}`;
  if (end) return `Completed ${formatDate(end)}`;
  if (start) return `Started ${formatDate(start)}`;
  return "Not started";
}
