const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Hardcoded English abbreviations so output does not depend on the runtime locale.
const MONTH_ABBREVIATIONS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

interface CalendarDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
}

/**
 * Parses a strict `YYYY-MM-DD` string into its calendar parts. Throws if the
 * string is not in that exact format or does not name a real calendar date
 * (e.g. `2026-02-30`, or `2027-02-29`).
 */
function parseIsoDate(isoDate: string, label: string): CalendarDate {
  if (typeof isoDate !== "string") {
    throw new Error(`${label} must be a string in YYYY-MM-DD format`);
  }

  const match = ISO_DATE_PATTERN.exec(isoDate);
  if (!match) {
    throw new Error(`${label} is not a valid ISO date (YYYY-MM-DD): "${isoDate}"`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  // setUTCFullYear so years 0–99 are not remapped to 1900–1999 as Date.UTC would do.
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`${label} is not a real calendar date: "${isoDate}"`);
  }

  return { year, month, day };
}

/** Days since the Unix epoch for a calendar date, using UTC so no DST shifts apply. */
function toDayNumber({ year, month, day }: CalendarDate): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return Math.round(date.getTime() / MS_PER_DAY);
}

function formatMonthDay({ month, day }: CalendarDate): string {
  return `${MONTH_ABBREVIATIONS[month - 1]} ${day}`;
}

/**
 * Formats an inclusive festival date range for display. Both arguments are
 * `YYYY-MM-DD` dates.
 *
 * - Single day:      "Nov 12, 2026"
 * - Same month:      "Nov 12–14, 2026"
 * - Cross month:     "Nov 30 – Dec 2, 2026"
 * - Cross year:      "Dec 31, 2026 – Jan 2, 2027"
 *
 * @throws {Error} if either argument is not a valid `YYYY-MM-DD` calendar date,
 *   or if `endIso` is before `startIso`.
 */
export function formatFestivalRange(startIso: string, endIso: string): string {
  const start = parseIsoDate(startIso, "startIso");
  const end = parseIsoDate(endIso, "endIso");

  const startDay = toDayNumber(start);
  const endDay = toDayNumber(end);

  if (endDay < startDay) {
    throw new Error(
      `endIso must not be before startIso: "${endIso}" is before "${startIso}"`,
    );
  }

  // Single day.
  if (startDay === endDay) {
    return `${formatMonthDay(start)}, ${start.year}`;
  }

  // Same month and year: "Nov 12–14, 2026".
  if (start.year === end.year && start.month === end.month) {
    return `${MONTH_ABBREVIATIONS[start.month - 1]} ${start.day}–${end.day}, ${start.year}`;
  }

  // Same year, different months: "Nov 30 – Dec 2, 2026".
  if (start.year === end.year) {
    return `${formatMonthDay(start)} – ${formatMonthDay(end)}, ${start.year}`;
  }

  // Different years: "Dec 31, 2026 – Jan 2, 2027".
  return `${formatMonthDay(start)}, ${start.year} – ${formatMonthDay(end)}, ${end.year}`;
}
