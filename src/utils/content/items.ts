import { getCollection, type CollectionEntry } from "astro:content";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import config from "@/config";
import { getPostUrl } from "@/utils/getPostPaths";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { resolveTimezone } from "@/utils/resolveTimezone";
import { DEFAULT_LOCALE, splitLocale } from "@/i18n/locales";
import { listed } from "./locale";
import { getNoteDate, getNoteUrl } from "./notes";
import { isVisible } from "./visibility";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * One list item for every listable content type. `key` (`type:id`) identifies
 * it: a post id and a note id can be equal, so the bare id is not unique.
 */
export type ContentItem = {
  type: "post" | "note";
  key: string;
  id: string;
  title: string;
  description?: string;
  /** Root-relative, trailing slash. */
  url: string;
  date?: Date;
  year: string;
  tags: string[];
  draft?: boolean;
  /** Language of the text: the list's, or the default one standing in. */
  lang: string;
  postDates?: {
    pubDatetime: Date;
    modDatetime?: Date | null;
    timezone?: string;
  };
};

/** `locale`: the language of the page the item links to (default: the post's). */
export function postToItem(
  post: CollectionEntry<"posts">,
  locale?: string
): ContentItem {
  const { title, description, tags, draft, pubDatetime, modDatetime } =
    post.data;
  return {
    type: "post",
    key: `post:${post.id}`,
    id: post.id,
    title,
    description,
    url: getPostUrl(post.id, post.filePath, locale),
    date: modDatetime ?? pubDatetime,
    year: splitLocale(post.id).path.split("/")[0],
    tags,
    draft,
    lang: splitLocale(post.id).locale,
    postDates: {
      pubDatetime,
      modDatetime,
      timezone: post.data.timezone,
    },
  };
}

/** `locale`: the language of the page the item links to (default: the note's). */
export function noteToItem(
  note: CollectionEntry<"notes">,
  locale?: string
): ContentItem {
  const { date, year } = getNoteDate(note);
  return {
    type: "note",
    key: `note:${note.id}`,
    id: note.id,
    title: note.data.title,
    description: note.data.description,
    url: getNoteUrl(note.id, locale),
    date,
    year,
    tags: note.data.tags,
    draft: note.data.draft,
    lang: splitLocale(note.id).locale,
  };
}

/** Sort time: the item's date, else 1 January of its folder year (site timezone). */
export function effectiveTime(item: ContentItem): number {
  if (item.date) return item.date.getTime();
  return dayjs
    .tz(`${item.year}-01-01 00:00`, resolveTimezone(config.site.timezone))
    .valueOf();
}

const seconds = (ms: number) => Math.floor(ms / 1000);

export function sortItems(items: ContentItem[]): ContentItem[] {
  return [...items].sort(
    (a, b) =>
      seconds(effectiveTime(b)) - seconds(effectiveTime(a)) ||
      a.title.localeCompare(b.title)
  );
}

/**
 * Posts enter the item model only through getSortedPosts (postFilter). Each
 * list is one language's (`site.locales`): its translations, plus the
 * default language's posts standing in with `features.i18n.fallback: "show"`.
 */
export async function getPostItems(
  locale: string = DEFAULT_LOCALE
): Promise<ContentItem[]> {
  const visible = getSortedPosts(await getCollection("posts"));
  return getSortedPosts(listed(visible, locale).map(page => page.entry)).map(
    post => postToItem(post, locale)
  );
}

export async function getNoteItems(
  locale: string = DEFAULT_LOCALE
): Promise<ContentItem[]> {
  const visible = (await getCollection("notes")).filter(isVisible);
  return sortItems(
    listed(visible, locale).map(page => noteToItem(page.entry, locale))
  );
}

export async function getAllItems(
  locale: string = DEFAULT_LOCALE
): Promise<ContentItem[]> {
  return sortItems([
    ...(await getPostItems(locale)),
    ...(await getNoteItems(locale)),
  ]);
}

/**
 * The date a list row shows: `YYYY-MM-DD` of the item's date in its timezone
 * (a post's own, else the site's), or the folder year when there is none.
 */
export function itemTime(item: ContentItem): { iso: string; text: string } {
  if (!item.date) return { iso: item.year, text: item.year };
  const zoned = dayjs(item.date).tz(
    resolveTimezone(item.postDates?.timezone ?? config.site.timezone)
  );
  return { iso: zoned.toISOString(), text: zoned.format("YYYY-MM-DD") };
}
