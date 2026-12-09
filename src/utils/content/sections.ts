import config from "@/config";
import { profileLinks } from "@/utils/badges";
import { getUniqueTags } from "@/utils/getUniqueTags";
import { getNoteItems, getPostItems } from "./items";
import { getVisibleProjects } from "./projects";
import { getLocalizedPage } from "./locale";
import { DEFAULT_LOCALE } from "@/i18n/locales";

/**
 * Which sections have published content in `locale`. Empty ones get no nav
 * entry or link.
 */
export async function getSections(locale?: string) {
  const [posts, notes, projects] = await Promise.all([
    getPostItems(locale),
    getNoteItems(locale),
    getVisibleProjects(locale),
  ]);
  return {
    posts: posts.length > 0,
    notes: notes.length > 0,
    projects: projects.length > 0,
    tags: getUniqueTags([...posts, ...notes]).length > 0,
  };
}

/**
 * /contact/ is built and linked when contact.md exists (in any language) or
 * `links` has a profile badge or a `hideAddress` email badge. The page lists
 * every profile, even those the footer dedupes, and the hidden address.
 * `page` is contact.md for `locale` (site.locales): its translation, the
 * original standing in, or "missing".
 */
export async function getContactPage(locale: string = DEFAULT_LOCALE) {
  const page = await getLocalizedPage("contact", locale);
  const profiles = profileLinks(config.links);
  const email = config.links.find(link => link.email);
  return page || profiles.length > 0 || email
    ? { page, profiles, email }
    : undefined;
}
