import { describe, expect, it } from "vitest";
import { createEventSlug } from "./slugify";

describe("createEventSlug", () => {
  describe("basic formatting", () => {
    it("lowercases and joins words with hyphens", () => {
      expect(createEventSlug("Rangotsav Fest")).toBe("rangotsav-fest");
    });

    it("collapses runs of whitespace into a single hyphen", () => {
      expect(createEventSlug("  Rangotsav    Fest  ")).toBe("rangotsav-fest");
    });

    it("collapses runs of hyphens and mixed separators", () => {
      expect(createEventSlug("Rangotsav---Fest -  - Day")).toBe(
        "rangotsav-fest-day",
      );
    });

    it("trims leading and trailing hyphens", () => {
      expect(createEventSlug("---Rangotsav---")).toBe("rangotsav");
    });

    it("keeps digits in the title", () => {
      expect(createEventSlug("Top 10 Rangoli")).toBe("top-10-rangoli");
    });
  });

  describe("unicode and accents", () => {
    it("strips accents from Latin letters", () => {
      expect(createEventSlug("Diwalí Mélà")).toBe("diwali-mela");
    });

    it("handles decomposed (NFD) input the same as composed input", () => {
      const composed = createEventSlug("Café Réunion");
      const decomposed = createEventSlug("Café Réunion");
      expect(decomposed).toBe(composed);
      expect(composed).toBe("cafe-reunion");
    });

    it("transliterates letters without a decomposition", () => {
      expect(createEventSlug("Straße Øl Læs")).toBe("strasse-ol-laes");
    });

    it("throws when the title is entirely non-Latin script", () => {
      expect(() => createEventSlug("दीवाली मेला")).toThrow(Error);
    });
  });

  describe("symbols and punctuation", () => {
    it("drops punctuation and symbols", () => {
      expect(createEventSlug("Diwali! Mela? (2026) #1 & more")).toBe(
        "diwali-mela-2026-1-more",
      );
    });

    it("treats apostrophes and ampersands as separators", () => {
      expect(createEventSlug("Kids' Art & Craft")).toBe("kids-art-craft");
    });

    it("treats underscores and slashes as separators", () => {
      expect(createEventSlug("rang_o/li")).toBe("rang-o-li");
    });
  });

  describe("year handling", () => {
    it("appends the year when provided", () => {
      expect(createEventSlug("Rangotsav", 2026)).toBe("rangotsav-2026");
    });

    it("does not duplicate a year the title already ends with", () => {
      expect(createEventSlug("Rangotsav 2026", 2026)).toBe("rangotsav-2026");
    });

    it("does not treat a year in the middle of the title as a suffix", () => {
      expect(createEventSlug("2026 Rangotsav", 2026)).toBe(
        "2026-rangotsav-2026",
      );
    });

    it("appends a different year even when the title ends with another year", () => {
      expect(createEventSlug("Rangotsav 2025", 2026)).toBe(
        "rangotsav-2025-2026",
      );
    });

    it("does not match a year that is only a substring of a larger number", () => {
      expect(createEventSlug("Batch 12026", 2026)).toBe("batch-12026-2026");
    });

    it("returns the title alone when the title is just the year", () => {
      expect(createEventSlug("2026", 2026)).toBe("2026");
    });

    it("does not duplicate the year when the title ends with it after punctuation", () => {
      expect(createEventSlug("Rangotsav (2026)", 2026)).toBe("rangotsav-2026");
    });

    it("omits the year suffix when no year is given", () => {
      expect(createEventSlug("Rangotsav 2026")).toBe("rangotsav-2026");
    });

    it("throws for a non-integer year", () => {
      expect(() => createEventSlug("Rangotsav", 2026.5)).toThrow(Error);
      expect(() => createEventSlug("Rangotsav", Number.NaN)).toThrow(Error);
    });
  });

  describe("empty results", () => {
    it("throws for an empty string", () => {
      expect(() => createEventSlug("")).toThrow(Error);
    });

    it("throws for whitespace only", () => {
      expect(() => createEventSlug("   \t\n  ")).toThrow(Error);
    });

    it("throws for punctuation only", () => {
      expect(() => createEventSlug("!!! ??? ...")).toThrow(Error);
    });

    it("throws for hyphens only", () => {
      expect(() => createEventSlug("- - -")).toThrow(Error);
    });

    it("throws for punctuation only even when a year is given", () => {
      expect(() => createEventSlug("!!!", 2026)).toThrow(Error);
    });
  });
});
