// Routes of the prefixed languages (`site.locales`): `/ja/blog/...` and so on
// are the same page files as `/blog/...`, added again under the prefix.
// Pages tell the languages apart with `Astro.currentLocale` and, in
// `getStaticPaths`, with `routeLocale(routePattern)` (src/i18n/locales.ts).
import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

/**
 * Page files with one copy for the whole site: the 404 page, robots.txt,
 * the site-wide OG image and 88x31 buttons.
 */
const SITE_WIDE = new Set([
  "404.astro",
  "robots.txt.ts",
  "og.png.ts",
  "[button].png.ts",
]);

/** Every routable file under `dir`, relative to it, `/`-separated. */
function pageFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(dirent => dirent.isFile())
    .map(dirent =>
      relative(dir, join(dirent.parentPath, dirent.name)).split(sep).join("/")
    )
    .filter(file => /\.(astro|ts|js|md|mdx)$/.test(file))
    .filter(file => !file.split("/").some(part => part.startsWith("_")));
}

/** `blog/[...slug]/index.png.ts` → `/blog/[...slug]/index.png`. */
export function routePattern(file: string): string {
  const path = file
    .replace(/\.(astro|ts|js|md|mdx)$/, "")
    .replace(/(^|\/)index$/, "");
  return `/${path}`.replace(/\/$/, "") || "/";
}

/** The routes to add for each prefixed locale. */
export function localeRoutes(
  pagesDir: string,
  locales: readonly string[]
): { pattern: string; entrypoint: string }[] {
  return pageFiles(pagesDir)
    .filter(file => !SITE_WIDE.has(file))
    .flatMap(file =>
      locales.map(locale => ({
        pattern: `/${locale}${routePattern(file)}`.replace(/\/$/, ""),
        entrypoint: join(pagesDir, file),
      }))
    );
}

/** Adds every page route again under each prefixed locale. */
export function localeRoutesIntegration(
  prefixedLocales: readonly string[]
): AstroIntegration {
  return {
    name: "starglow:locale-routes",
    hooks: {
      "astro:config:setup": ({ config, injectRoute }) => {
        if (prefixedLocales.length === 0) return;
        const pagesDir = fileURLToPath(new URL("./src/pages/", config.root));
        for (const route of localeRoutes(pagesDir, prefixedLocales)) {
          injectRoute(route);
        }
      },
    },
  };
}
