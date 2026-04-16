/**
 * Tests for link creation and validation logic.
 * These tests focus on the validation layer without hitting the database.
 */
import { isValidUrl, isValidSlug, generateSlug } from "@/lib/utils";

describe("Link creation validation", () => {
  describe("URL validation", () => {
    const validUrls = [
      "https://google.com",
      "https://www.example.com/path/to/page?query=value&other=123",
      "http://localhost:3000",
      "https://github.com/user/repo/blob/main/README.md",
    ];

    const invalidUrls = [
      "",
      "not a url",
      "ftp://example.com",
      "javascript:void(0)",
      "//example.com",
      "example.com",
    ];

    validUrls.forEach((url) => {
      it(`accepts valid URL: ${url}`, () => {
        expect(isValidUrl(url)).toBe(true);
      });
    });

    invalidUrls.forEach((url) => {
      it(`rejects invalid URL: "${url}"`, () => {
        expect(isValidUrl(url)).toBe(false);
      });
    });
  });

  describe("Slug validation", () => {
    const validSlugs = [
      "my-slug",
      "MySlug123",
      "a",
      "123",
      "my-awesome-slug",
    ];

    const invalidSlugs = [
      "",
      "has space",
      "has_underscore",
      "has.dot",
      "has@at",
      "a".repeat(65),
    ];

    validSlugs.forEach((slug) => {
      it(`accepts valid slug: "${slug}"`, () => {
        expect(isValidSlug(slug)).toBe(true);
      });
    });

    invalidSlugs.forEach((slug) => {
      it(`rejects invalid slug: "${slug}"`, () => {
        expect(isValidSlug(slug)).toBe(false);
      });
    });
  });

  describe("Slug generation", () => {
    it("generates slugs matching the allowed pattern", () => {
      for (let i = 0; i < 20; i++) {
        const slug = generateSlug();
        expect(isValidSlug(slug)).toBe(true);
      }
    });

    it("generates slugs of length 7", () => {
      const slug = generateSlug();
      expect(slug.length).toBe(7);
    });
  });
});
