import { readFile } from "node:fs/promises";
import type { AstroIntegration } from "astro";

const articleTime = (html: string, key: string): string | undefined =>
  new RegExp(`<meta property="article:${key}" content="([^"]+)"`).exec(
    html
  )?.[1];

export function pageLastmod(html: string): string | undefined {
  return (
    articleTime(html, "modified_time") ?? articleTime(html, "published_time")
  );
}

/** A page that asks search engines to leave it out (the "missing" pages). */
export function isNoindex(html: string): boolean {
  return /<meta name="robots" content="noindex">/.test(html);
}

/** The page's hreflang alternates (site.locales), x-default included. */
export function pageAlternates(html: string): { lang: string; url: string }[] {
  return [
    ...html.matchAll(
      /<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g
    ),
  ].map(([, lang, url]) => ({ lang: lang!, url: url! }));
}

/**
 * The sitemap's serialize step, which reads each built page: its lastmod,
 * its language alternates, and no entry at all for a noindex page.
 */
export function sitemapLastmod(base: string) {
  let outDir: URL | undefined;
  const integration: AstroIntegration = {
    name: "starglow:sitemap-lastmod",
    hooks: {
      "astro:config:done": ({ config }) => {
        outDir = config.outDir;
      },
    },
  };
  const serialize = async <
    T extends {
      url: string;
      lastmod?: string;
      links?: { lang: string; url: string }[];
    },
  >(
    item: T
  ): Promise<T | undefined> => {
    if (!outDir) return item;
    const path = new URL(item.url).pathname.slice(base.length);
    const file = new URL(`.${path}index.html`, outDir);
    const html = await readFile(file, "utf8").catch(() => "");
    // Left out: noindex pages, and stand-ins in another language
    // (features.i18n.fallback: "show"), whose canonical is the original.
    if (isNoindex(html) || html.includes('class="translation-notice"')) {
      return undefined;
    }
    const lastmod = pageLastmod(html);
    const links = pageAlternates(html);
    return {
      ...item,
      ...(lastmod && { lastmod }),
      ...(links.length > 0 && { links }),
    };
  };
  return { integration, serialize };
}
