import { generateSlug, isValidUrl, isValidSlug, truncateUrl, formatDate } from "@/lib/utils";

describe("generateSlug", () => {
  it("generates a 7-character alphanumeric slug", () => {
    const slug = generateSlug();
    expect(slug).toHaveLength(7);
    expect(slug).toMatch(/^[a-zA-Z0-9]+$/);
  });

  it("generates unique slugs", () => {
    const slugs = new Set(Array.from({ length: 100 }, () => generateSlug()));
    expect(slugs.size).toBe(100);
  });
});

describe("isValidUrl", () => {
  it("accepts valid http URLs", () => {
    expect(isValidUrl("http://example.com")).toBe(true);
    expect(isValidUrl("http://example.com/path?query=1")).toBe(true);
  });

  it("accepts valid https URLs", () => {
    expect(isValidUrl("https://example.com")).toBe(true);
    expect(isValidUrl("https://sub.example.com/path")).toBe(true);
  });

  it("rejects invalid URLs", () => {
    expect(isValidUrl("not-a-url")).toBe(false);
    expect(isValidUrl("")).toBe(false);
    expect(isValidUrl("javascript:alert(1)")).toBe(false);
    expect(isValidUrl("ftp://example.com")).toBe(false);
  });

  it("rejects URLs without protocol", () => {
    expect(isValidUrl("example.com")).toBe(false);
    expect(isValidUrl("www.example.com")).toBe(false);
  });
});

describe("isValidSlug", () => {
  it("accepts valid slugs", () => {
    expect(isValidSlug("my-slug")).toBe(true);
    expect(isValidSlug("slug123")).toBe(true);
    expect(isValidSlug("MySlug")).toBe(true);
    expect(isValidSlug("a")).toBe(true);
  });

  it("rejects invalid slugs", () => {
    expect(isValidSlug("")).toBe(false);
    expect(isValidSlug("has space")).toBe(false);
    expect(isValidSlug("has_underscore")).toBe(false);
    expect(isValidSlug("has@symbol")).toBe(false);
    expect(isValidSlug("a".repeat(65))).toBe(false);
  });
});

describe("truncateUrl", () => {
  it("returns short URLs unchanged", () => {
    const url = "https://example.com";
    expect(truncateUrl(url)).toBe(url);
  });

  it("truncates long URLs", () => {
    const url = "https://example.com/" + "a".repeat(100);
    const result = truncateUrl(url, 60);
    expect(result).toHaveLength(63); // 60 + "..."
    expect(result.endsWith("...")).toBe(true);
  });
});

describe("formatDate", () => {
  it("formats a date string", () => {
    const result = formatDate("2024-01-15");
    expect(result).toContain("Jan");
    expect(result).toContain("15");
    expect(result).toContain("2024");
  });

  it("formats a Date object", () => {
    const date = new Date("2024-06-01");
    const result = formatDate(date);
    expect(result).toContain("Jun");
  });
});
