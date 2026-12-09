# starglow-custom

A modified version of [starglow](https://github.com/glowing-space/starglow),
the minimal, developer-flavoured Astro theme for blogs, notes and projects.
It adds optional features on top of starglow and merges every starglow
release.

<picture>
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/home-light.png">
  <img alt="Home page of the demo site in the dark starglow palette: a pink pixel wordmark under a softly glowing header band, a short intro, a row of specialties in monospace, a list of posts and notes with their dates, and the preview tab in the bottom left corner" src=".github/assets/home-dark.png">
</picture>

**[Live demo](https://demitas1.github.io/starglow-custom/)** · [starglow (upstream)](https://github.com/glowing-space/starglow) · [starglow demo](https://glowing-space.github.io/starglow/)

## Added in starglow-custom

Each addition keeps the starglow look until you use it.

- **Cover images** for notes and projects: `cover` and `coverAlt` in the
  frontmatter show an image at the top of the page.
  `features.coverImage.ogImage: true` also makes it the page's og:image.
- **Math** with `features.math: true`: `$inline$` and `$$display$$` formulas,
  rendered by KaTeX at build time. Only pages with math load its stylesheet;
  a wide equation scrolls on its own.
- **Mermaid diagrams** with `features.mermaid: true`: a ` ```mermaid ` code
  block is drawn in the browser in the palette's colours and redrawn when the
  theme changes. Only pages with a diagram load Mermaid; without JavaScript
  the diagram source shows instead.
- **Several languages** with `site.locales`: the default language at `/`,
  the others under a prefix (`/ja/`), and a language menu in the header.
  Translations sit in a `<locale>/` folder under the same path. Each
  language gets its own lists, tags, search, RSS feed and 404 page, with
  `hreflang` links in pages and the sitemap. An entry without a translation
  gets a "not available" page, or with `features.i18n.fallback: "show"` the
  original text in that language's UI. Static HTML only: no redirects and no
  language detection. Japanese UI strings included; see
  [docs/i18n.md](docs/i18n.md).

## starglow features

- Posts, notes and projects, with tags and related content
- Banded header with an optional ambient glow and a pixel wordmark
- Labelled code, table and callout blocks; GitHub alerts; MDX; optional Obsidian syntax and Templater templates in `templates/obsidian/`
- Vim-style statusline with h/j/k/l, 88x31 footer badges, a terminal-style 404
- Pagefind search, RSS, sitemap, generated Open Graph images, JSON-LD
- 4 dark and 5 light palettes, or your own, checked for WCAG AA; a live preview panel for demos
- Almost no client JavaScript; a static `dist/` for any host
- One typed, validated config file: a typo fails the build and names the key you meant

## Screenshots

| Dark                                                                                                                                                                                                       | Light                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| ![A post in the dark starglow palette: the five callouts (note, tip, important, warning, caution), each with a tinted background and border, above the vim-style statusline](.github/assets/post-dark.png) | ![The same part of the post in the light sand palette](.github/assets/post-light.png) |

![The same post section, with its five tinted callouts and the statusline, in all nine palettes, three by three: dark starglow, void, aurora and ember, then light starglow, paper, petal, frost and sand](.github/assets/palettes.png)

![The bottom of the home page in the dark starglow palette: the writing list and the Projects section, then the footer with contact and impressum links, a rule, the copyright line on the left and a "powered by starglow" credit on the right, and three 88x31 badges (rss, astro, no cookies)](.github/assets/footer.png)

![The preview panel open on the home page in the dark aurora palette, with selects for the dark and light palette and the ambient light, checkboxes for wordmark glow and statusline, and a reset button](.github/assets/preview-open.png)

## Get started

```bash
git clone https://github.com/demitas1/starglow-custom.git my-site
cd my-site
git remote rename origin custom     # keeps upgrades a merge
pnpm install
pnpm dev                            # http://localhost:4321/
```

Edit `starglow.config.ts` (hover a key for its docs), set `site.url` and `site.base` to your origin and subpath, replace the demo content in `src/content/` and push: the GitHub Pages workflow deploys `dist/`.

To upgrade, merge this repository: `git fetch custom && git merge custom/main`,
then `pnpm install && pnpm build`. [UPGRADING.md](UPGRADING.md) lists the files
that are yours; it is written for starglow, so read `custom/main` where it says
a starglow release.

## Contributing

Issues and pull requests about the additions are welcome. Read
[CONTRIBUTING.md](CONTRIBUTING.md) first; security issues go through
[SECURITY.md](SECURITY.md). Report problems in starglow itself
[upstream](https://github.com/glowing-space/starglow).

## Credits

<img alt="glowing.space" src=".github/assets/glowing-space.png" width="228">

starglow-custom is maintained by [demitas1](https://github.com/demitas1).

starglow is made by [Andrii Filiurskyi](https://github.com/filiurskyi), a
[glowing.space](https://glowing.space) project.

Originally inspired by [AstroPaper](https://github.com/satnaing/astro-paper).
Thanks, Sat Naing. Fonts: Inter, JetBrains Mono and Pixelify Sans (SIL OFL), and Noto Sans JP (SIL OFL) for Japanese text in generated preview images. See [NOTICE](NOTICE).

AI was used in research, writing, or editing.

## Licence

[MIT](LICENSE), as starglow. Keeping the "powered by starglow" footer credit
is appreciated, not required.
