import { describe, expect, it } from "vitest";
import { formatFestivalRange } from "./dateFormat";

describe("formatFestivalRange", () => {
  describe("single day", () => {
    it("formats a single day as 'Mon D, YYYY'", () => {
      expect(formatFestivalRange("2026-11-12", "2026-11-12")).toBe(
        "Nov 12, 2026",
      );
    });

    it("does not zero-pad the day", () => {
      expect(formatFestivalRange("2026-11-05", "2026-11-05")).toBe(
        "Nov 5, 2026",
      );
    });

    it("formats the first day of the year", () => {
      expect(formatFestivalRange("2027-01-01", "2027-01-01")).toBe(
        "Jan 1, 2027",
      );
    });

    it("formats the last day of the year", () => {
      expect(formatFestivalRange("2026-12-31", "2026-12-31")).toBe(
        "Dec 31, 2026",
      );
    });
  });

  describe("same month", () => {
    it("formats an inclusive range within one month with an en dash", () => {
      expect(formatFestivalRange("2026-11-12", "2026-11-14")).toBe(
        "Nov 12–14, 2026",
      );
    });

    it("formats a two-day range", () => {
      expect(formatFestivalRange("2026-11-12", "2026-11-13")).toBe(
        "Nov 12–13, 2026",
      );
    });

    it("formats a range covering the whole month", () => {
      expect(formatFestivalRange("2026-11-01", "2026-11-30")).toBe(
        "Nov 1–30, 2026",
      );
    });

    it("does not zero-pad days in a same-month range", () => {
      expect(formatFestivalRange("2026-11-01", "2026-11-03")).toBe(
        "Nov 1–3, 2026",
      );
    });
  });

  describe("cross month, same year", () => {
    it("formats a range spanning two months with spaced en dash", () => {
      expect(formatFestivalRange("2026-11-30", "2026-12-02")).toBe(
        "Nov 30 – Dec 2, 2026",
      );
    });

    it("formats a range spanning consecutive months by one day", () => {
      expect(formatFestivalRange("2026-10-31", "2026-11-01")).toBe(
        "Oct 31 – Nov 1, 2026",
      );
    });

    it("formats a range spanning several months", () => {
      expect(formatFestivalRange("2026-03-15", "2026-08-20")).toBe(
        "Mar 15 – Aug 20, 2026",
      );
    });
  });

  describe("cross year", () => {
    it("formats a range spanning New Year with the year on both ends", () => {
      expect(formatFestivalRange("2026-12-31", "2027-01-02")).toBe(
        "Dec 31, 2026 – Jan 2, 2027",
      );
    });

    it("formats a range spanning a full year boundary", () => {
      expect(formatFestivalRange("2026-11-28", "2027-11-28")).toBe(
        "Nov 28, 2026 – Nov 28, 2027",
      );
    });
  });

  describe("leap days", () => {
    it("formats a single leap day", () => {
      expect(formatFestivalRange("2028-02-29", "2028-02-29")).toBe(
        "Feb 29, 2028",
      );
    });

    it("formats a same-month range ending on a leap day", () => {
      expect(formatFestivalRange("2028-02-28", "2028-02-29")).toBe(
        "Feb 28–29, 2028",
      );
    });

    it("formats a range starting on a leap day", () => {
      expect(formatFestivalRange("2028-02-29", "2028-03-01")).toBe(
        "Feb 29 – Mar 1, 2028",
      );
    });

    it("formats a range spanning a leap day across a month boundary", () => {
      expect(formatFestivalRange("2028-02-27", "2028-03-02")).toBe(
        "Feb 27 – Mar 2, 2028",
      );
    });

    it("formats a range including Feb 29 in a century leap year", () => {
      expect(formatFestivalRange("2000-02-28", "2000-03-01")).toBe(
        "Feb 28 – Mar 1, 2000",
      );
    });

    it("formats a range ending in Feb 28 of a non-leap year", () => {
      expect(formatFestivalRange("2027-02-27", "2027-02-28")).toBe(
        "Feb 27–28, 2027",
      );
    });

    it("throws for Feb 29 in a non-leap year (1900 is not a leap year)", () => {
      expect(() => formatFestivalRange("1900-02-29", "1900-02-29")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for Feb 29 in a non-leap year used as an end date", () => {
      expect(() => formatFestivalRange("2027-02-28", "2027-02-29")).toThrow(
        /endIso is not a real calendar date/,
      );
    });
  });

  describe("ordering", () => {
    it("throws when endIso is one day before startIso", () => {
      expect(() => formatFestivalRange("2026-11-13", "2026-11-12")).toThrow(
        /endIso must not be before startIso/,
      );
    });

    it("throws when endIso is before startIso across a month boundary", () => {
      expect(() => formatFestivalRange("2026-12-02", "2026-11-30")).toThrow(
        /endIso must not be before startIso/,
      );
    });

    it("throws when endIso is before startIso across a year boundary", () => {
      expect(() => formatFestivalRange("2027-01-02", "2026-12-31")).toThrow(
        /endIso must not be before startIso/,
      );
    });

    it("throws Error instances for reversed ranges", () => {
      expect(() => formatFestivalRange("2026-11-13", "2026-11-12")).toThrow(
        Error,
      );
    });
  });

  describe("invalid input", () => {
    it("throws when startIso is an empty string", () => {
      expect(() => formatFestivalRange("", "2026-11-12")).toThrow(/startIso/);
    });

    it("throws when endIso is an empty string", () => {
      expect(() => formatFestivalRange("2026-11-12", "")).toThrow(/endIso/);
    });

    it("throws for a non-date startIso", () => {
      expect(() => formatFestivalRange("diwali", "2026-11-12")).toThrow(
        /startIso/,
      );
    });

    it("throws for a non-date endIso", () => {
      expect(() => formatFestivalRange("2026-11-12", "diwali")).toThrow(
        /endIso/,
      );
    });

    it("throws for a slash-separated date", () => {
      expect(() => formatFestivalRange("2026/11/12", "2026-11-14")).toThrow(
        /startIso/,
      );
    });

    it("throws for a day-first format", () => {
      expect(() => formatFestivalRange("12-11-2026", "2026-11-14")).toThrow(
        /startIso/,
      );
    });

    it("throws for a missing zero-padding", () => {
      expect(() => formatFestivalRange("2026-11-1", "2026-11-14")).toThrow(
        /startIso/,
      );
    });

    it("throws for a date-time string instead of a date", () => {
      expect(() =>
        formatFestivalRange("2026-11-12T00:00:00Z", "2026-11-14"),
      ).toThrow(/startIso/);
    });

    it("throws for a string with surrounding whitespace", () => {
      expect(() => formatFestivalRange("2026-11-12", " 2026-11-14")).toThrow(
        /endIso/,
      );
    });

    it("throws for a month out of range", () => {
      expect(() => formatFestivalRange("2026-13-01", "2026-13-02")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for a month of zero", () => {
      expect(() => formatFestivalRange("2026-00-10", "2026-11-14")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for a day of zero", () => {
      expect(() => formatFestivalRange("2026-11-00", "2026-11-14")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for a day out of range for the month", () => {
      expect(() => formatFestivalRange("2026-04-31", "2026-05-02")).toThrow(
        /real calendar date/,
      );
    });

    it("throws when endIso is an impossible date even if startIso is valid", () => {
      expect(() => formatFestivalRange("2026-11-12", "2026-02-30")).toThrow(
        /endIso is not a real calendar date/,
      );
    });

    it("throws when startIso is an impossible date even if endIso is valid", () => {
      expect(() => formatFestivalRange("2026-02-30", "2026-11-14")).toThrow(
        /startIso is not a real calendar date/,
      );
    });

    it("throws when both dates are invalid, naming startIso first", () => {
      expect(() => formatFestivalRange("nope", "also nope")).toThrow(
        /startIso/,
      );
    });

    it("throws for non-string startIso at runtime", () => {
      expect(() =>
        formatFestivalRange(20261112 as unknown as string, "2026-11-14"),
      ).toThrow(/must be a string/);
    });

    it("throws for non-string endIso at runtime", () => {
      expect(() =>
        formatFestivalRange("2026-11-12", null as unknown as string),
      ).toThrow(/must be a string/);
    });

    it("throws an Error instance for invalid input", () => {
      expect(() => formatFestivalRange("bad", "2026-11-12")).toThrow(Error);
    });
  });
});
