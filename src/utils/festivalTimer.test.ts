import { describe, expect, it } from "vitest";
import { getDaysUntilFestival } from "./festivalTimer";

describe("getDaysUntilFestival", () => {
  describe("future dates", () => {
    it("counts one day for the next day", () => {
      expect(getDaysUntilFestival("2026-11-29", "2026-11-28")).toBe(1);
    });

    it("counts days within the same month", () => {
      expect(getDaysUntilFestival("2026-12-25", "2026-12-01")).toBe(24);
    });

    it("counts across a month boundary", () => {
      expect(getDaysUntilFestival("2027-01-01", "2026-12-28")).toBe(4);
    });

    it("counts across a year boundary", () => {
      expect(getDaysUntilFestival("2027-11-28", "2026-11-28")).toBe(365);
    });

    it("counts a full leap year correctly", () => {
      // 2028 is a leap year (366 days, Feb 29 included)
      expect(getDaysUntilFestival("2029-01-01", "2028-01-01")).toBe(366);
    });

    it("counts over a non-leap February", () => {
      expect(getDaysUntilFestival("2027-03-01", "2027-02-01")).toBe(28);
    });

    it("counts over a leap February", () => {
      expect(getDaysUntilFestival("2028-03-01", "2028-02-01")).toBe(29);
    });

    it("counts a long span in the future", () => {
      expect(getDaysUntilFestival("2050-01-01", "2026-01-01")).toBe(8766);
    });
  });

  describe("same day", () => {
    it("returns 0 when both dates are identical", () => {
      expect(getDaysUntilFestival("2026-10-20", "2026-10-20")).toBe(0);
    });

    it("returns 0 for the same leap day", () => {
      expect(getDaysUntilFestival("2028-02-29", "2028-02-29")).toBe(0);
    });
  });

  describe("past dates", () => {
    it("returns 0 when the festival was yesterday", () => {
      expect(getDaysUntilFestival("2026-11-27", "2026-11-28")).toBe(0);
    });

    it("returns 0 for a date many months in the past", () => {
      expect(getDaysUntilFestival("2025-10-20", "2026-11-28")).toBe(0);
    });

    it("returns 0 across a year boundary in the past", () => {
      expect(getDaysUntilFestival("2026-12-31", "2027-01-01")).toBe(0);
    });
  });

  describe("calendar handling", () => {
    it("handles year 0000 without remapping to 1900", () => {
      expect(getDaysUntilFestival("0001-01-01", "0000-01-01")).toBe(366);
    });

    it("handles years 0–99 without remapping to the 1900s", () => {
      expect(getDaysUntilFestival("0050-01-01", "0049-01-01")).toBe(365);
    });
  });

  describe("invalid input", () => {
    it("throws when targetDateISO is an empty string", () => {
      expect(() => getDaysUntilFestival("", "2026-11-28")).toThrow(
        /targetDateISO/,
      );
    });

    it("throws when nowDateISO is an empty string", () => {
      expect(() => getDaysUntilFestival("2026-12-25", "")).toThrow(
        /nowDateISO/,
      );
    });

    it("throws for a non-date string", () => {
      expect(() => getDaysUntilFestival("diwali", "2026-11-28")).toThrow(
        /targetDateISO/,
      );
    });

    it("throws for a wrong separator", () => {
      expect(() => getDaysUntilFestival("2026/12/25", "2026-11-28")).toThrow(
        /targetDateISO/,
      );
    });

    it("throws for a day-first format", () => {
      expect(() => getDaysUntilFestival("25-12-2026", "2026-11-28")).toThrow(
        /targetDateISO/,
      );
    });

    it("throws for a missing zero-padding", () => {
      expect(() => getDaysUntilFestival("2026-1-5", "2026-11-28")).toThrow(
        /targetDateISO/,
      );
    });

    it("throws for a date-time string instead of a date", () => {
      expect(() =>
        getDaysUntilFestival("2026-12-25T00:00:00Z", "2026-11-28"),
      ).toThrow(/targetDateISO/);
    });

    it("throws for a string with surrounding whitespace", () => {
      expect(() => getDaysUntilFestival(" 2026-12-25", "2026-11-28")).toThrow(
        /targetDateISO/,
      );
    });

    it("throws for a month out of range", () => {
      expect(() => getDaysUntilFestival("2026-13-01", "2026-11-28")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for a month of zero", () => {
      expect(() => getDaysUntilFestival("2026-00-10", "2026-11-28")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for a day out of range for the month", () => {
      expect(() => getDaysUntilFestival("2026-04-31", "2026-11-28")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for Feb 29 in a non-leap year", () => {
      expect(() => getDaysUntilFestival("2027-02-29", "2026-11-28")).toThrow(
        /real calendar date/,
      );
    });

    it("throws for a day of zero", () => {
      expect(() => getDaysUntilFestival("2026-11-00", "2026-11-28")).toThrow(
        /real calendar date/,
      );
    });

    it("throws when nowDateISO is invalid even if target is valid", () => {
      expect(() => getDaysUntilFestival("2026-12-25", "2026-02-30")).toThrow(
        /nowDateISO/,
      );
    });

    it("throws when both dates are invalid, naming the target first", () => {
      expect(() => getDaysUntilFestival("nope", "also nope")).toThrow(
        /targetDateISO/,
      );
    });

    it("throws for non-string input at runtime", () => {
      expect(() =>
        getDaysUntilFestival(20261225 as unknown as string, "2026-11-28"),
      ).toThrow(/must be a string/);
    });

    it("throws an Error instance", () => {
      expect(() => getDaysUntilFestival("bad", "2026-11-28")).toThrow(Error);
    });
  });
});
