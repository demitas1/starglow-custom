# Starglow theme — customization investigation

Investigation notes for extending the **Starglow** Astro theme. Written as a starting brief for an implementation session.

- Demo: https://glowing-space.github.io/starglow/
- Repo: https://github.com/glowing-space/starglow (MIT)
- Commit inspected: `e40a294` (2026-12-05), version `0.2.0`
- Stack: Astro 7, Tailwind 4, pnpm, Shiki, Pagefind, Node >= 22

## Summary

| Feature                                            | Status today             | Effort              | Notes                                                                                       |
| -------------------------------------------------- | ------------------------ | ------------------- | ------------------------------------------------------------------------------------------- |
| MDX                                                | ✅ Supported             | none                | `@astrojs/mdx` enabled; demo post `src/content/blog/2026/what-a-theme-demo-should-show.mdx` |
| Images inside note/project body                    | ✅ Supported             | none                | Relative `![alt](./img.png)` is optimized by `src/utils/remarkImages.ts`                    |
| Cover/thumbnail image for notes & projects         | ✅ Done (`dd1cdd1`)      | small (~1h)         | Add schema field + render                                                                   |
| Math (KaTeX)                                       | ✅ Done (`3e49bc3`)      | small (<1h)         | `remark-math` + `rehype-katex`                                                              |
| Mermaid diagrams                                   | ✅ Done (`4ce4c3d`)      | small–medium (1–2h) | Must keep Shiki away from ` ```mermaid ` blocks                                             |
| Multiple languages + switcher next to theme toggle | ✅ Done (`docs/i18n.md`) | medium (days)       | UI strings already externalized; routing is the main work                                   |

Suggested order: cover images → KaTeX → Mermaid → i18n.

**Status:** all four are implemented in starglow-custom (see the README's
"Added in starglow-custom"). The sections below are the original
investigation, kept for reference; where the implementation differs, the
"Decisions" section at the end says how.

## Project conventions to respect

- `UPGRADING.md`: the site is a copy of starglow and upstream releases get merged in. Files that are "yours" (never touched upstream): `starglow.config.ts`, `src/content/**`, `src/custom/Head.astro`, `src/custom/BodyEnd.astro`, `src/custom/PostEnd.astro`, `public/**`. Put changes there where possible and keep the rest of the diff small to make upstream merges easier.
- Config is validated with zod in `src/types/config.ts`, so new config keys need a schema entry and a default.
- `pnpm build` runs `astro check` plus extra scripts (`scripts/check-markers.ts`, the search index). There are also `pnpm test` (vitest), `pnpm lint` and `pnpm verify`. Keep them passing.
- `trailingSlash: "always"`, `build.format: "directory"`.

## Key files

- `astro.config.ts`: integrations, `i18n` block (line ~71), and the custom `markdown.processor: unified({ remarkPlugins, rehypePlugins })` (line ~80). Plugin order matters (comment in the file). Shiki runs before all rehype plugins. MDX inherits this processor. `shikiConfig` uses a CSS-variables theme driven by palettes.
- `src/content.config.ts`: collections `posts`, `notes`, `projects`, `pages`. Schemas use `frontmatter(...)`, a `z.strictObject` wrapper, so **unknown frontmatter keys fail the build**. New fields must be added to the schema.
- `src/i18n/index.ts`: `useLocale(Astro)` returns `Astro.currentLocale ?? config.site.lang`. `useTranslations(locale)` loads `src/i18n/lang/*.ts` with `import.meta.glob`. It already supports several string files; only routing and config limit it to one.
- `src/i18n/lang/en.ts`: about 150 lines of UI strings. Type in `src/i18n/types.ts`.
- `src/components/Header.astro`: `.site-tools` div holding the search link and `#theme-btn` (lines ~82–108). Already uses `getRelativeLocaleUrl(locale, ...)`.
- `src/scripts/theme.ts`: light/dark toggle logic. A model for the lang switcher's script, if it needs one.
- `src/layouts/Layout.astro`: `<html lang={useLocale(Astro)}>` (line ~115).
- `src/components/ProjectRow.astro`, `ItemRow.astro`, `IndexRow.astro`: list rows (text only).
- `src/pages/**`: 28 route files (see the i18n section).
- `src/utils/content/` (`notes.ts`, `projects.ts`, `items.ts`, `visibility.ts`, ...): collection queries and URL helpers.

---

## 1. Cover images for notes and projects

**Today:** Images inside the body already work. Local raster images next to the `.md` get width, `srcset` and format settings from `config.images` (`maxWidth`, `format: webp`, `quality`) in `starglow.config.ts`. List rows and page headers have no image.

**Plan:**

1. In `src/content.config.ts`, change `notes` and `projects` to `schema: ({ image }) => frontmatter({ ..., cover: image().optional(), coverAlt: z.string().optional() })`. `posts` already uses the `({ image })` form for `ogImage`, so copy that.
2. Render the cover with `astro:assets` `<Image>` on:
   - project detail page: `src/pages/projects/[slug].astro`
   - note detail page: `src/pages/notes/[year]/[slug].astro`
3. Optional: a small thumbnail in `ProjectRow.astro` / `IndexRow.astro`. Keep it opt-in (e.g. a config flag) to keep the theme's minimal look.
4. Optional: use `cover` as the OG image fallback (`src/pages/projects/[slug]/index.png.ts`, `src/pages/notes/[year]/[slug]/index.png.ts`).
5. Add a sample cover to one demo project and note.

Notes: Obsidian mode (`features.obsidian`) drops a list of keys; make sure `cover` isn't one of them. Remember `pnpm build` prunes draft assets (`scripts/draft-assets.ts --prune`).

## 2. Math (KaTeX)

1. `pnpm add remark-math rehype-katex katex`
2. `astro.config.ts`: add `remarkMath` to `remarkPlugins`, and `rehypeKatex` early in `rehypePlugins` (before `rehypeAutolinkHeadings` / callouts; heading-anchor text uses `hastText`, so check that math inside headings still produces sensible labels).
3. Load the CSS: `import "katex/dist/katex.min.css"` or a `<link>` in `src/custom/Head.astro`. Better: load it only on pages that contain math (check for `.katex` at build time, or add a frontmatter flag) to keep page weight low. The theme tracks page weight (`src/utils/pageWeight.ts`).
4. KaTeX fonts: make sure they're bundled and served under `config.site.base` (the GitHub Pages demo uses a base path).
5. Check that formula colours follow the palette/dark mode (KaTeX inherits `color`, so this should be fine) and that wide display math scrolls horizontally on mobile.
6. Add a demo block to `what-a-theme-demo-should-show.mdx`.

Rendering is build-time only, so readers get no JavaScript.

## 3. Mermaid

**Gotcha:** Shiki highlights code blocks before any rehype plugin runs, so a ` ```mermaid ` block would arrive already highlighted. Exclude it, e.g. `shikiConfig.excludeLangs: ["mermaid"]` (confirm the option name for this Astro version) or handle the block in a remark plugin before highlighting.

Two options:

- **A. Build-time SVG** (`rehype-mermaid`, strategy `inline-svg`): no JS for readers, but the build needs Playwright + Chromium, which makes the `Dockerfile` / `./dev.sh ci` / CI heavier. Hard to follow palette and light/dark switching.
- **B. Client-side (recommended):** a remark plugin turns ` ```mermaid ` into `<pre class="mermaid">`. A script loaded only when `.mermaid` exists on the page dynamically imports `mermaid`, sets `theme: "base"` with `themeVariables` read from the palette CSS custom properties, and re-renders when `#theme-btn` toggles. Simple build; about 1 MB of JS only on pages that have diagrams.

Also: Pagefind should ignore the diagram source (`data-pagefind-ignore`), and the image zoom/pan in `ArticleEnhancements.astro` could be reused for large diagrams.

## 4. Multiple languages + switcher

**Current state:**

- `starglow.config.ts` → `site.lang: "en"` (a single string, validated by a regex in `src/types/config.ts` ~line 255).
- `astro.config.ts` → `i18n: { locales: [LANG], defaultLocale: LANG, routing: { prefixDefaultLocale: false } }`, and it loads `src/i18n/lang/${LANG}.ts` at config time for build-time strings (heading-link aria label, scrollable table label used inside the markdown processor).
- Components already call `useTranslations(useLocale(Astro))` (about 40 files), and links use `getRelativeLocaleUrl`.

**Plan:**

1. **Config:** allow `site.lang` to be a list (or add `site.locales: string[]` with `site.lang` as the default). Update the zod schema plus the existence check for `src/i18n/lang/<locale>.ts` in `astro.config.ts`. Set `i18n.locales` to all of them; keep `prefixDefaultLocale: false` so the default language stays at `/`.
2. **Strings:** add `src/i18n/lang/ja.ts` (or whichever language), copied from `en.ts`. The markdown processor uses build-time strings for one locale only; either accept that (aria labels in the default language) or move those labels into a post-render step.
3. **Content model** (decide first). Options:
   - folder per locale: `src/content/notes/ja/...` (simple; the id/URL helpers in `src/utils/content/entryIds.ts` and `postEntryId.ts` need to strip the locale segment), or
   - a `lang` frontmatter field plus a `translationKey` to link translations.
     Add a helper `getEntriesForLocale(collection, locale)` and use it in every list/tag/RSS/related query (`src/utils/content/*`, `getSortedPosts.ts`, `getUniqueTags.ts`, `RelatedContent.astro`).
4. **Routing:** about 28 files in `src/pages/`. Either move them under `src/pages/[...lang]/` with `getStaticPaths` producing one entry per locale (the default locale gets `undefined` so it stays unprefixed), or add `src/pages/ja/...` wrappers that re-export the shared page components. Includes: index, about, `[...page]`, blog/notes/projects lists and detail pages, tags, search, 404, `rss.xml.ts` (one feed per locale), OG image endpoints (`*.png.ts`), `robots.txt.ts`.
5. **Switcher:** in `Header.astro`, add a link or small menu inside `.site-tools` right after `#theme-btn`, styled with the existing `icon-btn` class. It links to the current page in the other locale (`getRelativeLocaleUrl`, or a translation lookup for content pages; fall back to that locale's home page when there is no translation). Add a label string to `src/i18n/types.ts` and each lang file (e.g. `a11y.switchLanguage`). It can be plain links with no JS, unlike the theme toggle.
6. **SEO / extras:** `<link rel="alternate" hreflang>` in `Layout.astro`, sitemap i18n option (`@astrojs/sitemap` supports `i18n`), `<html lang>` (already locale-aware), date formatting (dayjs locale), Pagefind (indexes `lang` automatically; filter results by the current language), and `src/content/pages/*.md` (home/about) per locale.
7. **Tests:** extend vitest tests in `tests/` and run `pnpm verify` on the dist output.

**Shortcut:** if only one non-English language is needed (no switcher), copy `en.ts` to `<lang>.ts`, translate it and set `site.lang`. That works today with no code changes.

## Decisions

- **Mermaid:** client-side (option B), behind `features.mermaid`. A remark
  plugin turns the block into a custom node, so Shiki never sees it.
- **Languages:** `site.locales`, default language unprefixed, others under
  `/<locale>/`. Japanese strings ship with the theme.
- **Content layout:** per-locale folders (`src/content/<collection>/<locale>/`,
  same path as the original).
- **Routing:** neither of the options in step 4. An integration
  (`src/i18n/localeRoutes.ts`) injects every page file again under each
  prefix, so the page files stay where upstream has them.
- **Missing translations:** `features.i18n.fallback`, `"hide"` (default: a
  noindex "not available" page) or `"show"` (the original text in the
  language's UI). No redirects, no language detection. Details in
  [i18n.md](i18n.md).

Still open:

- Cover thumbnails in list rows, or only on detail pages? (Detail pages only
  for now.)
