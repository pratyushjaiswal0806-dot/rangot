import { describe, expect, it } from "vitest";
import { calculateOrderTotal } from "./pricing";

describe("calculateOrderTotal", () => {
  describe("valid totals without a code", () => {
    it("sums unit price times quantity across items", () => {
      expect(
        calculateOrderTotal([
          { unitPrice: 100, qty: 2 },
          { unitPrice: 50, qty: 1 },
        ]),
      ).toEqual({ subtotal: 250, discount: 0, total: 250 });
    });

    it("returns zero totals for an empty order", () => {
      expect(calculateOrderTotal([])).toEqual({
        subtotal: 0,
        discount: 0,
        total: 0,
      });
    });

    it("treats a blank code as no discount", () => {
      expect(
        calculateOrderTotal([{ unitPrice: 200, qty: 1 }], "   "),
      ).toEqual({ subtotal: 200, discount: 0, total: 200 });
    });

    it("accepts zero price and zero quantity", () => {
      expect(
        calculateOrderTotal([
          { unitPrice: 0, qty: 5 },
          { unitPrice: 40, qty: 0 },
        ]),
      ).toEqual({ subtotal: 0, discount: 0, total: 0 });
    });
  });

  describe("percentage code EARLY15", () => {
    it("takes 15% off the subtotal", () => {
      expect(
        calculateOrderTotal([{ unitPrice: 200, qty: 1 }], "EARLY15"),
      ).toEqual({ subtotal: 200, discount: 30, total: 170 });
    });

    it("applies to the whole order, not per item", () => {
      expect(
        calculateOrderTotal(
          [
            { unitPrice: 100, qty: 1 },
            { unitPrice: 300, qty: 2 },
          ],
          "EARLY15",
        ),
      ).toEqual({ subtotal: 700, discount: 105, total: 595 });
    });

    it("rounds the discount to 2 decimal places", () => {
      // 15% of 33.33 = 4.9995 -> 5.00
      expect(
        calculateOrderTotal([{ unitPrice: 33.33, qty: 1 }], "EARLY15"),
      ).toEqual({ subtotal: 33.33, discount: 5, total: 28.33 });
    });

    it("gives a zero discount on a zero subtotal", () => {
      expect(
        calculateOrderTotal([{ unitPrice: 0, qty: 3 }], "EARLY15"),
      ).toEqual({ subtotal: 0, discount: 0, total: 0 });
    });
  });

  describe("flat code FEST100", () => {
    it("takes 100 off the subtotal", () => {
      expect(
        calculateOrderTotal([{ unitPrice: 250, qty: 1 }], "FEST100"),
      ).toEqual({ subtotal: 250, discount: 100, total: 150 });
    });

    it("floors the total at zero when the discount exceeds the subtotal", () => {
      expect(
        calculateOrderTotal([{ unitPrice: 60, qty: 1 }], "FEST100"),
      ).toEqual({ subtotal: 60, discount: 60, total: 0 });
    });

    it("gives a total of zero for an exact match with the subtotal", () => {
      expect(
        calculateOrderTotal([{ unitPrice: 100, qty: 1 }], "FEST100"),
      ).toEqual({ subtotal: 100, discount: 100, total: 0 });
    });

    it("gives a zero discount on an empty order", () => {
      expect(calculateOrderTotal([], "FEST100")).toEqual({
        subtotal: 0,
        discount: 0,
        total: 0,
      });
    });
  });

  describe("code matching", () => {
    it("ignores case and surrounding whitespace", () => {
      expect(
        calculateOrderTotal([{ unitPrice: 200, qty: 1 }], " early15 "),
      ).toEqual({ subtotal: 200, discount: 30, total: 170 });
    });

    it("throws on an unknown code", () => {
      expect(() =>
        calculateOrderTotal([{ unitPrice: 200, qty: 1 }], "NOPE"),
      ).toThrow(/Unknown discount code/);
    });

    it("throws on an inherited object property name used as a code", () => {
      expect(() =>
        calculateOrderTotal([{ unitPrice: 200, qty: 1 }], "constructor"),
      ).toThrow(/Unknown discount code/);
    });
  });

  describe("floating-point precision", () => {
    it("avoids 0.1 + 0.2 artefacts in the subtotal", () => {
      expect(
        calculateOrderTotal([
          { unitPrice: 0.1, qty: 1 },
          { unitPrice: 0.2, qty: 1 },
        ]),
      ).toEqual({ subtotal: 0.3, discount: 0, total: 0.3 });
    });

    it("rounds a fractional line total to the nearest cent", () => {
      // 1.005 is stored as 1.00499999..., so rounding must still land on 1.01
      expect(
        calculateOrderTotal([{ unitPrice: 1.005, qty: 1 }]),
      ).toEqual({ subtotal: 1.01, discount: 0, total: 1.01 });
    });

    it("keeps total equal to subtotal minus discount after rounding", () => {
      const result = calculateOrderTotal(
        [
          { unitPrice: 19.99, qty: 3 },
          { unitPrice: 0.07, qty: 11 },
        ],
        "EARLY15",
      );
      expect(result.subtotal).toBe(Math.round(result.subtotal * 100) / 100);
      expect(result.discount).toBe(Math.round(result.discount * 100) / 100);
      expect(result.total).toBe(
        Math.round((result.subtotal - result.discount) * 100) / 100,
      );
    });

    it("returns values with at most 2 decimal places", () => {
      const { subtotal, discount, total } = calculateOrderTotal(
        [
          { unitPrice: 0.333, qty: 7 },
          { unitPrice: 12.7, qty: 3 },
        ],
        "EARLY15",
      );
      for (const value of [subtotal, discount, total]) {
        expect(Number(value.toFixed(2))).toBe(value);
      }
    });
  });

  describe("invalid inputs", () => {
    it("throws on a negative unit price", () => {
      expect(() =>
        calculateOrderTotal([{ unitPrice: -1, qty: 1 }]),
      ).toThrow(/unitPrice/);
    });

    it("throws on a negative quantity", () => {
      expect(() =>
        calculateOrderTotal([{ unitPrice: 10, qty: -2 }]),
      ).toThrow(/qty/);
    });

    it("throws on a NaN unit price", () => {
      expect(() =>
        calculateOrderTotal([{ unitPrice: NaN, qty: 1 }]),
      ).toThrow(/unitPrice/);
    });

    it("throws on an infinite quantity", () => {
      expect(() =>
        calculateOrderTotal([{ unitPrice: 10, qty: Infinity }]),
      ).toThrow(/qty/);
    });

    it("reports the index of the offending item", () => {
      expect(() =>
        calculateOrderTotal([
          { unitPrice: 10, qty: 1 },
          { unitPrice: 10, qty: -1 },
        ]),
      ).toThrow(/index 1/);
    });

    it("throws an Error instance", () => {
      expect(() =>
        calculateOrderTotal([{ unitPrice: -5, qty: 1 }]),
      ).toThrow(Error);
    });
  });
});
