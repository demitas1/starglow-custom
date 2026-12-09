// Markdown plugins for `features.math` (remark-math + rehype-katex).

type MdNode = { type: string; children?: MdNode[] };
type VFileLike = {
  data: { astro?: { frontmatter?: Record<string, unknown> } };
};

const hasMath = (node: MdNode): boolean =>
  node.type === "math" ||
  node.type === "inlineMath" ||
  (node.children ?? []).some(hasMath);

/**
 * Remark plugin, after remark-math: sets `hasMath: true` in the entry's
 * `remarkPluginFrontmatter` when it has a formula, so only those pages load
 * the KaTeX stylesheet.
 */
export const remarkMathFlag = () => (tree: MdNode, file: VFileLike) => {
  if (!hasMath(tree)) return;
  const astro = (file.data.astro ??= {});
  (astro.frontmatter ??= {}).hasMath = true;
};

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const hasClass = (node: HastNode, name: string): boolean => {
  const value = node.properties?.className;
  return Array.isArray(value) && value.includes(name);
};

/**
 * Rehype plugin, after rehype-katex:
 * - wraps each display equation in a focusable scrolling region
 *   (`div.math-display`), as tables are, so a wide one scrolls instead of
 *   widening the page. Options: `{ label }`, the region's accessible name.
 * - keeps the MathML copy (`.katex-mathml`, read by screen readers) out of
 *   the search index, which already holds the visible text.
 */
export const rehypeMathDisplay =
  (options: { label?: string } = {}) =>
  (tree: HastNode) => {
    const { label = "Scrollable equation" } = options;
    const visit = (node: HastNode) => {
      if (!node.children) return;
      node.children = node.children.map(child => {
        if (child.type !== "element") return child;
        if (hasClass(child, "katex-mathml")) {
          child.properties = { ...child.properties, dataPagefindIgnore: true };
          return child;
        }
        if (hasClass(child, "katex-display")) {
          visit(child);
          return {
            type: "element",
            tagName: "div",
            properties: {
              className: ["math-display"],
              tabIndex: 0,
              role: "region",
              ariaLabel: label,
            },
            children: [child],
          };
        }
        visit(child);
        return child;
      });
    };
    visit(tree);
  };

const KATEX_CSS = "virtual:starglow/katex-css";
const RESOLVED_KATEX_CSS = `\0${KATEX_CSS}`;

/**
 * Vite plugin for `virtual:starglow/katex-css`: the URL of the KaTeX
 * stylesheet when math is on, else undefined. Off, the stylesheet and its
 * fonts are never imported, so the build emits none of them.
 */
export const katexCssPlugin = (enabled: boolean) => ({
  name: "starglow:katex-css",
  resolveId: (id: string) =>
    id === KATEX_CSS ? RESOLVED_KATEX_CSS : undefined,
  load: (id: string) => {
    if (id !== RESOLVED_KATEX_CSS) return undefined;
    return enabled
      ? 'export { default } from "katex/dist/katex.min.css?url";'
      : "export default undefined;";
  },
});
