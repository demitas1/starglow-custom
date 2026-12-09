import { getRelativeLocaleUrl } from "astro:i18n";
import { BLOG_PATH } from "@/content.config";
import { slugifyStr } from "./slugify";
import { splitLocale } from "@/i18n/locales";

// A translation's locale folder (`blog/ja/...`) is not part of its URL path.
function getPostPathSegments(filePath: string | undefined): string[] {
  const inside = filePath?.replace(BLOG_PATH, "").replace(/^\/+/, "");
  return (
    (inside === undefined ? undefined : splitLocale(inside).path)
      ?.split("/")
      .filter(path => path !== "")
      .filter(path => !path.startsWith("_"))
      .slice(0, -1)
      .map(segment => slugifyStr(segment)) ?? []
  );
}

function getIdSlug(id: string): string {
  const postId = id.split("/");
  return postId.length > 0 ? String(postId[postId.length - 1]) : id;
}

function getPostSlugPath(id: string, filePath: string | undefined): string {
  const pathSegments = getPostPathSegments(filePath);
  const slug = getIdSlug(id);
  return pathSegments.length > 0
    ? [...pathSegments, slug].join("/")
    : String(slug);
}

/** Route param for `getStaticPaths`, without base or locale: `/2026/my-post`. */
export function getPostSlug(id: string, filePath: string | undefined): string {
  return `/${getPostSlugPath(id, filePath)}`;
}

/**
 * Link URL with locale and base applied: `/blog/2026/my-post`. The locale
 * defaults to the post's own (`/ja/blog/...` for a translation).
 */
export function getPostUrl(
  id: string,
  filePath: string | undefined,
  locale: string = splitLocale(id).locale
): string {
  return getRelativeLocaleUrl(locale, `blog/${getPostSlugPath(id, filePath)}`);
}
