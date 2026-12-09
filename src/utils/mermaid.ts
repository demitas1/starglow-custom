// Markdown and Vite plugins for `features.mermaid` (diagrams drawn in the
// browser by src/components/MermaidScript.astro).

type MdNode = {
  type: string;
  lang?: string | null;
  value?: string;
  data?: object;
  children?: MdNode[];
};
type VFileLike = {
  data: { astro?: { frontmatter?: Record<string, unknown> } };
};

/**
 * Remark plugin: turns each ` ```mermaid ` block into
 * `div.mermaid-diagram > pre.mermaid` holding the diagram source, before
 * Shiki can highlight it, and sets `hasMermaid: true` in the entry's
 * `remarkPluginFrontmatter` so only those pages load Mermaid.
 *
 * The div is a focusable scrolling region, as tables are, so a wide diagram
 * scrolls instead of widening the page. Options: `{ label }`, the region's
 * accessible name. It stays out of the search index: the source is markup,
 * not prose. Without JavaScript the source shows as it is.
 */
export const remarkMermaid =
  (options: { label?: string } = {}) =>
  (tree: MdNode, file: VFileLike) => {
    const { label = "Scrollable diagram" } = options;
    let found = false;
    // A node of its own: a `code` node would still be wrapped in <pre>.
    const visit = (node: MdNode) => {
      if (!node.children) return;
      node.children = node.children.map(child => {
        if (child.type !== "code" || child.lang !== "mermaid") {
          visit(child);
          return child;
        }
        found = true;
        return {
          type: "mermaidDiagram",
          data: {
            hName: "div",
            hProperties: {
              className: ["mermaid-diagram"],
              tabIndex: 0,
              role: "region",
              ariaLabel: label,
              dataPagefindIgnore: true,
            },
            hChildren: [
              {
                type: "element",
                tagName: "pre",
                properties: { className: ["mermaid"] },
                children: [{ type: "text", value: child.value ?? "" }],
              },
            ],
          },
        };
      });
    };
    visit(tree);
    if (!found) return;
    const astro = (file.data.astro ??= {});
    (astro.frontmatter ??= {}).hasMermaid = true;
  };

const MERMAID = "virtual:starglow/mermaid";
const RESOLVED_MERMAID = `\0${MERMAID}`;

/**
 * Vite plugin for `virtual:starglow/mermaid`: a loader for the Mermaid
 * library when diagrams are on, else undefined. Off, Mermaid is never
 * imported, so the build emits none of its chunks.
 */
export const mermaidPlugin = (enabled: boolean) => ({
  name: "starglow:mermaid",
  resolveId: (id: string) => (id === MERMAID ? RESOLVED_MERMAID : undefined),
  load: (id: string) => {
    if (id !== RESOLVED_MERMAID) return undefined;
    return enabled
      ? 'export default () => import("mermaid").then(m => m.default);'
      : "export default undefined;";
  },
});
