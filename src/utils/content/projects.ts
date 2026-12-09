import { getCollection, type CollectionEntry } from "astro:content";
import { getRelativeLocaleUrl } from "astro:i18n";
import { DEFAULT_LOCALE, splitLocale } from "@/i18n/locales";
import { listed } from "./locale";
import { isVisible } from "./visibility";

type Project = CollectionEntry<"projects">;

export const STATUS_ORDER = {
  active: 0,
  maintained: 1,
  archived: 2,
} as const;

/** Featured first, then active → maintained → archived, then title. */
export function sortProjects<
  T extends {
    data: {
      featured: boolean;
      status: keyof typeof STATUS_ORDER;
      title: string;
    };
  },
>(projects: T[]): T[] {
  return [...projects].sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      STATUS_ORDER[a.data.status] - STATUS_ORDER[b.data.status] ||
      a.data.title.localeCompare(b.data.title)
  );
}

/**
 * `/projects/<slug>/`. The locale defaults to the project's own
 * (`/ja/projects/...` for a translation).
 */
export function getProjectUrl(
  id: string,
  locale: string = splitLocale(id).locale
): string {
  return getRelativeLocaleUrl(locale, `projects/${splitLocale(id).path}`);
}

/** All visible projects, in every language. */
export async function getAllVisibleProjects(): Promise<Project[]> {
  return (await getCollection("projects")).filter(isVisible);
}

/**
 * The projects one language lists (`site.locales`): its translations, plus
 * the default language's standing in with `features.i18n.fallback: "show"`.
 */
export async function getVisibleProjects(
  locale: string = DEFAULT_LOCALE
): Promise<Project[]> {
  return listed(await getAllVisibleProjects(), locale).map(page => page.entry);
}
