import { describe, expect, it, vi } from "vitest";
import {
  localizedId,
  routeLocale,
  splitLocale,
  withLocaleFolder,
} from "@/i18n/locales";
import { listed, localize } from "@/utils/content/locale";
import { routePattern } from "@/i18n/localeRoutes";
import { getNoteParts } from "@/utils/content/entryIds";

vi.mock("@/config", () => ({
  default: {
    site: { lang: "en", locales: ["en", "ja", "zh"] },
    features: { i18n: { fallback: "hide" } },
  },
}));

describe("locale ids", () => {
  it("splits a locale folder off a content id", () => {
    expect(splitLocale("ja/2026/my-note")).toEqual({
      locale: "ja",
      path: "2026/my-note",
    });
    expect(splitLocale("2026/my-note")).toEqual({
      locale: "en",
      path: "2026/my-note",
    });
    // Only a configured locale is a locale folder.
    expect(splitLocale("de/2026/my-note").locale).toBe("en");
    // The default language has no folder of its own.
    expect(splitLocale("en/2026/my-note").locale).toBe("en");
  });

  it("puts the locale folder back in front of an id", () => {
    expect(localizedId("ja", "about")).toBe("ja/about");
    expect(localizedId("en", "about")).toBe("about");
    expect(
      withLocaleFolder("ja/2026/my-note.md", path => path.slice(0, -3))
    ).toBe("ja/2026/my-note");
  });

  it("reads a route's locale from its pattern", () => {
    expect(routeLocale("/ja/notes/[year]/[slug]")).toBe("ja");
    expect(routeLocale("/notes/[year]/[slug]")).toBe("en");
    expect(routeLocale("/[...page]")).toBe("en");
  });

  it("gives a translated note the same route params", () => {
    expect(getNoteParts("ja/2026/my-note")).toEqual(
      getNoteParts("2026/my-note")
    );
  });

  it("turns page files into route patterns", () => {
    expect(routePattern("index.astro")).toBe("/");
    expect(routePattern("blog/[...slug]/index.png.ts")).toBe(
      "/blog/[...slug]/index.png"
    );
    expect(routePattern("notes/[year]/[slug].astro")).toBe(
      "/notes/[year]/[slug]"
    );
  });
});

const entries = [
  { id: "both" },
  { id: "ja/both" },
  { id: "en-only" },
  { id: "ja/ja-only" },
  { id: "zh/zh-only" },
];
const statusOf = (locale: string, fallback?: "hide" | "show") =>
  Object.fromEntries(
    localize(entries, locale, { fallback }).map(page => [
      page.baseId,
      [page.status, page.entry.id],
    ])
  );

describe("localize", () => {
  it("builds a page for every entry in every language", () => {
    expect(statusOf("ja")).toEqual({
      both: ["translated", "ja/both"],
      "en-only": ["missing", "en-only"],
      "ja-only": ["translated", "ja/ja-only"],
      "zh-only": ["missing", "zh/zh-only"],
    });
    expect(statusOf("en")).toEqual({
      both: ["translated", "both"],
      "en-only": ["translated", "en-only"],
      // No English: the original is the first language that has it.
      "ja-only": ["missing", "ja/ja-only"],
      "zh-only": ["missing", "zh/zh-only"],
    });
  });

  it("lets only the default language stand in, with fallback show", () => {
    expect(statusOf("ja", "show")).toMatchObject({
      "en-only": ["fallback", "en-only"],
      "zh-only": ["missing", "zh/zh-only"],
    });
    expect(statusOf("en", "show")).toMatchObject({
      "ja-only": ["missing", "ja/ja-only"],
    });
  });

  it("lists no missing pages", () => {
    expect(listed(entries, "ja").map(page => page.baseId)).toEqual([
      "both",
      "ja-only",
    ]);
  });
});
