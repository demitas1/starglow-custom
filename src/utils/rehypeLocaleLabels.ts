// Rehype plugin for `site.locales`: the Markdown processor is built once,
// with the default language's labels, so this rewrites them in a
// translation (a file in a locale folder such as `src/content/notes/ja/`).
import { relative, sep } from "node:path";
import { tplStr } from "../i18n/format";

/** The build-time labels the Markdown plugins add, per language. */
export type MarkdownLabels = {
  /** `{{heading}}` is the heading text. */
  headingLink: string;
  scrollableTable: string;
  scrollableMath: string;
  scrollableDiagram: string;
};

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

type Options = {
  /** Labels per locale; the default language's are the ones in the tree. */
  labels: Record<string, MarkdownLabels>;
  defaultLocale: string;
  /** Absolute path of `src/content/`. */
  contentDir: string;
};

const LABELLED_REGIONS: [string, keyof MarkdownLabels][] = [
  ["table-wrapper", "scrollableTable"],
  ["math-display", "scrollableMath"],
  ["mermaid-diagram", "scrollableDiagram"],
];

const hasClass = (node: HastNode, name: string): boolean => {
  const value = node.properties?.className;
  return Array.isArray(value) && value.includes(name);
};

/**
 * The locale of a content file from its folder: `notes/ja/2026/x.md` → "ja".
 * Files outside `contentDir`, or outside a locale folder, are the default's.
 */
export function fileLocale(
  path: string | undefined,
  { labels, defaultLocale, contentDir }: Options
): string {
  if (!path) return defaultLocale;
  const parts = relative(contentDir, path).split(sep);
  const folder = parts[1];
  return parts[0] !== ".." && folder !== undefined && folder in labels
    ? folder
    : defaultLocale;
}

/** The heading text inside a label built from `template`. */
function headingOf(label: string, template: string): string | undefined {
  const [before = "", after = ""] = template.split("{{heading}}");
  if (!label.startsWith(before) || !label.endsWith(after)) return undefined;
  return label.slice(before.length, label.length - after.length);
}

export const rehypeLocaleLabels =
  (options: Options) => (tree: HastNode, file: { path?: string }) => {
    const locale = fileLocale(file.path, options);
    if (locale === options.defaultLocale) return;
    const from = options.labels[options.defaultLocale]!;
    const to = options.labels[locale]!;

    const visit = (node: HastNode) => {
      for (const child of node.children ?? []) {
        if (child.type !== "element") continue;
        const label = child.properties?.ariaLabel;
        if (typeof label === "string") {
          if (hasClass(child, "heading-link")) {
            const heading = headingOf(label, from.headingLink);
            if (heading !== undefined) {
              child.properties!.ariaLabel = tplStr(to.headingLink, { heading });
            }
          }
          for (const [className, key] of LABELLED_REGIONS) {
            if (hasClass(child, className) && label === from[key]) {
              child.properties!.ariaLabel = to[key];
            }
          }
        }
        visit(child);
      }
    };
    visit(tree);
  };
