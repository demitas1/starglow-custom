import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getAllItems } from "@/utils/content/items";
import { getRelativeLocaleUrl } from "astro:i18n";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import config from "@/config";

function xmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}

export async function GET(context: APIContext) {
  if (!context.site) {
    throw new Error("[rss] site is not configured (site.url)");
  }

  // One feed per language (site.locales), with only what is written in it:
  // no stand-ins (features.i18n.fallback: "show").
  const locale = context.currentLocale ?? DEFAULT_LOCALE;
  const items = (await getAllItems(locale)).filter(
    item => item.lang === locale
  );
  const home = getRelativeLocaleUrl(locale, "");
  const feedUrl = new URL(`${home}rss.xml`, context.site).href;
  const times = items.flatMap(item => (item.date ? [item.date.getTime()] : []));
  const lastBuildDate =
    times.length > 0 ? new Date(Math.max(...times)).toUTCString() : undefined;

  return rss({
    title: config.site.title,
    description: config.site.description,
    site: new URL(home, context.site),
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: [
      `<atom:link href="${xmlAttr(feedUrl)}" rel="self" type="application/rss+xml"/>`,
      `<language>${locale}</language>`,
      lastBuildDate && `<lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    ]
      .filter(Boolean)
      .join(""),
    items: items.map(item => ({
      title: item.title,
      link: item.url,
      description: item.description,
      categories: [item.type, ...item.tags],
      ...(item.date && { pubDate: item.date }),
    })),
  });
}
