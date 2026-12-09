// The site's languages (`site.lang`, `site.locales`) and the locale part of
// content ids and routes. No `astro:` imports, so `content.config.ts` can
// import this module.
import config from "@/config";

/** The default language, served at the root of the site. */
export const DEFAULT_LOCALE: string = config.site.lang;

/** Every language, the default first. */
export const LOCALES: readonly string[] = [
  DEFAULT_LOCALE,
  ...(config.site.locales ?? []).filter(locale => locale !== DEFAULT_LOCALE),
];

/** The languages served under a prefix: `/ja/`. */
export const PREFIXED_LOCALES: readonly string[] = LOCALES.slice(1);

export const isMultilingual = LOCALES.length > 1;

/**
 * Splits the locale folder off a content path or id: `ja/2026/my-note` →
 * `{ locale: "ja", path: "2026/my-note" }`. A path without one is in the
 * default language.
 */
export function splitLocale(path: string): { locale: string; path: string } {
  const slash = path.indexOf("/");
  const first = slash === -1 ? "" : path.slice(0, slash);
  return PREFIXED_LOCALES.includes(first)
    ? { locale: first, path: path.slice(slash + 1) }
    : { locale: DEFAULT_LOCALE, path };
}

/** The id of the `locale` version of an entry: `ja/` + path, or the path. */
export function localizedId(locale: string, path: string): string {
  return locale === DEFAULT_LOCALE ? path : `${locale}/${path}`;
}

/**
 * The locale a route builds pages for, from its pattern: the routes added
 * for a language (astro.config.ts) start with `/<locale>/`.
 */
export function routeLocale(routePattern: string): string {
  const first = routePattern.split("/").find(Boolean) ?? "";
  return PREFIXED_LOCALES.includes(first) ? first : DEFAULT_LOCALE;
}

/**
 * Id of an entry that may sit in a locale folder (`ja/2026/my-note.md`):
 * `build` makes the id from the path inside it, and the locale folder is
 * put back in front (`ja/2026/my-note`).
 */
export function withLocaleFolder(
  entry: string,
  build: (path: string) => string
): string {
  const { locale, path } = splitLocale(entry);
  return localizedId(locale, build(path));
}
