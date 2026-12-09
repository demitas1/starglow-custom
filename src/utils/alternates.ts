// This page in each language (`site.locales`), for the language menu and
// the hreflang links.
import { getRelativeLocaleUrl } from "astro:i18n";
import { LOCALES } from "@/i18n/locales";
import { getAllItems } from "@/utils/content/items";
import { slugifyStr } from "@/utils/slugify";
import { stripBase, stripLocale } from "@/utils/withBase";

export type Alternate = {
  locale: string;
  /** Root-relative, with base and locale prefix. */
  href: string;
  /** The same page; false when it fell back to its section's first page. */
  exact: boolean;
};

/**
 * The path of this page in `target`, without base or locale. Every entry has
 * a page in every language (src/utils/content/locale.ts), so the path stays.
 * Pages that depend on a language's content fall back to their section: a
 * later page of a list goes to its first page, a tag no page of that
 * language has goes to the tag index.
 */
async function alternatePath(
  parts: string[],
  target: string
): Promise<{ path: string; exact: boolean }> {
  const [section, second, third] = parts;
  // /blog/2/, /notes/2/, /tags/<tag>/2/: the other language's count differs.
  // (/blog/2026/<slug>/ is a post: three parts.)
  if (
    (section === "blog" || section === "notes") &&
    parts.length === 2 &&
    /^\d+$/.test(second ?? "")
  ) {
    return { path: section, exact: false };
  }
  if (section === "tags" && second) {
    const tags = new Set(
      (await getAllItems(target)).flatMap(item => item.tags.map(slugifyStr))
    );
    if (!tags.has(decodeURIComponent(second))) {
      return { path: "tags", exact: false };
    }
    if (third) return { path: `tags/${second}`, exact: false };
  }
  return { path: parts.join("/"), exact: true };
}

/** This page (`pathname`, in `locale`) in every language, `locale` included. */
export async function getAlternates(
  pathname: string,
  locale: string
): Promise<Alternate[]> {
  const parts = stripLocale(stripBase(pathname), locale)
    .split("/")
    .filter(Boolean);
  // The 404 page (built as /404.html, rendered as /404/) stands for any
  // missing path: each language's home.
  const notFound = parts.length === 1 && parts[0] === "404";
  return Promise.all(
    LOCALES.map(async target => {
      if (notFound) {
        return {
          locale: target,
          href: getRelativeLocaleUrl(target, ""),
          exact: false,
        };
      }
      if (target === locale) {
        return { locale, href: pathname, exact: true };
      }
      const { path, exact } = await alternatePath(parts, target);
      return {
        locale: target,
        href: getRelativeLocaleUrl(target, path),
        exact,
      };
    })
  );
}
