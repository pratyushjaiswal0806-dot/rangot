// Characters with no Unicode decomposition that still need a sensible ASCII form.
const SPECIAL_LETTERS: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  đ: "d",
  ł: "l",
  ħ: "h",
  ı: "i",
};

const SPECIAL_LETTER_PATTERN = new RegExp(`[${Object.keys(SPECIAL_LETTERS).join("")}]`, "g");

/**
 * Builds a URL-safe slug for an event title, optionally suffixed with a year.
 *
 * - Lowercases and strips diacritics (`Diwalí Mélà` → `diwali-mela`).
 * - Replaces any run of non-alphanumeric characters (whitespace, hyphens,
 *   punctuation, symbols) with a single hyphen, then trims edge hyphens.
 * - Appends `-{year}` unless the title already ends with that year.
 *
 * Throws if the title has no letters or digits to build a slug from, or if
 * `year` is not a whole number.
 */
export function createEventSlug(title: string, year?: number): string {
  if (year !== undefined && !Number.isInteger(year)) {
    throw new Error(`Invalid year for slug: ${year}`);
  }

  const base = title
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(SPECIAL_LETTER_PATTERN, (ch) => SPECIAL_LETTERS[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (base === "") {
    throw new Error(`Cannot create a slug from title: ${JSON.stringify(title)}`);
  }

  if (year === undefined) {
    return base;
  }

  const yearSuffix = String(year);
  if (base === yearSuffix || base.endsWith(`-${yearSuffix}`)) {
    return base;
  }
  return `${base}-${yearSuffix}`;
}
