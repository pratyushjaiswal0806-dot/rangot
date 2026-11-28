const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Converts a strict `YYYY-MM-DD` string into a UTC day number (days since
 * the Unix epoch). Throws if the string is not in that exact format or does
 * not name a real calendar date (e.g. `2026-02-30`).
 */
function toDayNumber(isoDate: string, label: string): number {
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

  // Use setUTCFullYear so years 0–99 are not remapped to 1900–1999 as Date.UTC would do.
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

  return Math.round(date.getTime() / MS_PER_DAY);
}

/**
 * Returns the number of whole calendar days from `nowDateISO` until
 * `targetDateISO`. Both arguments are `YYYY-MM-DD` dates; time of day and
 * time zones are not involved.
 *
 * - Future target: positive number of days.
 * - Same day: 0.
 * - Past target: 0 (never negative).
 *
 * @throws {Error} if either argument is not a valid `YYYY-MM-DD` calendar date.
 */
export function getDaysUntilFestival(
  targetDateISO: string,
  nowDateISO: string,
): number {
  const targetDay = toDayNumber(targetDateISO, "targetDateISO");
  const nowDay = toDayNumber(nowDateISO, "nowDateISO");

  return Math.max(0, targetDay - nowDay);
}
