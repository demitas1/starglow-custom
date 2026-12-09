// Which entry each language shows (`site.locales`, `features.i18n`).
import { getCollection, type CollectionEntry } from "astro:content";
import config from "@/config";
import { DEFAULT_LOCALE, LOCALES, splitLocale } from "@/i18n/locales";

/**
 * How a page of one language relates to its entry:
 * - "translated": the entry is in that language.
 * - "fallback": no translation; the default-language entry stands in
 *   (`features.i18n.fallback: "show"`).
 * - "missing": no translation; the page only says so and links to `entry`,
 *   the original.
 */
export type TranslationStatus = "translated" | "fallback" | "missing";

export type Localized<T> = {
  /** The entry the page is built from (for "missing", the original). */
  entry: T;
  /** The language of the page. */
  locale: string;
  /** The language of `entry`. */
  entryLocale: string;
  /** The entry's id without its locale folder: the same in every language. */
  baseId: string;
  status: TranslationStatus;
  /** The languages the entry is written in: the hreflang alternates. */
  translations: string[];
};

/**
 * One page per entry for `locale`: every entry in any language gets a page in
 * every language, so the language switcher always has a page to link to.
 * Pass only visible entries (drafts already filtered).
 */
export function localize<T extends { id: string }>(
  entries: T[],
  locale: string,
  {
    fallback = config.features.i18n.fallback,
  }: { fallback?: "hide" | "show" } = {}
): Localized<T>[] {
  const byBase = new Map<string, Map<string, T>>();
  for (const entry of entries) {
    const { locale: entryLocale, path } = splitLocale(entry.id);
    const versions = byBase.get(path) ?? new Map<string, T>();
    versions.set(entryLocale, entry);
    byBase.set(path, versions);
  }

  return [...byBase].map(([baseId, versions]): Localized<T> => {
    const translations = LOCALES.filter(other => versions.has(other));
    const own = versions.get(locale);
    if (own) {
      return {
        entry: own,
        locale,
        entryLocale: locale,
        baseId,
        status: "translated",
        translations,
      };
    }
    const original = versions.get(DEFAULT_LOCALE);
    if (original && fallback === "show") {
      return {
        entry: original,
        locale,
        entryLocale: DEFAULT_LOCALE,
        baseId,
        status: "fallback",
        translations,
      };
    }
    // The original: the default language's, else the first language that has it.
    const sourceLocale = original
      ? DEFAULT_LOCALE
      : LOCALES.find(other => versions.has(other))!;
    return {
      entry: versions.get(sourceLocale)!,
      locale,
      entryLocale: sourceLocale,
      baseId,
      status: "missing",
      translations,
    };
  });
}

/** The pages of `locale` that lists, tags and feeds show: no "missing" ones. */
export function listed<T extends { id: string }>(
  entries: T[],
  locale: string
): Localized<T>[] {
  return localize(entries, locale).filter(page => page.status !== "missing");
}

/**
 * The `src/content/pages/` entry `baseId` (e.g. "about") for `locale`, or
 * undefined when no language has it.
 */
export async function getLocalizedPage(
  baseId: string,
  locale: string,
  options?: { fallback?: "hide" | "show" }
): Promise<Localized<CollectionEntry<"pages">> | undefined> {
  const versions = (await getCollection("pages")).filter(
    entry => splitLocale(entry.id).path === baseId
  );
  return localize(versions, locale, options)[0];
}
