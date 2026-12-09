import { describe, expect, it } from "vitest";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { mermaidPlugin, remarkMermaid } from "@/utils/mermaid";

// The Mermaid part of the processor in astro.config.ts, with and without
// features.mermaid. Shiki on, as in the site build.
const render = async (markdown: string, mermaid = true) => {
  const processor = await createMarkdownProcessor({
    remarkPlugins: mermaid
      ? [[remarkMermaid, { label: "Scrollable diagram" }]]
      : [],
  });
  const { code, metadata } = await processor.render(markdown);
  return { html: code, frontmatter: metadata.frontmatter };
};

const diagram = "```mermaid\nflowchart LR\n  A[<b>x</b>] --> B\n```";

describe("features.mermaid", () => {
  it("turns a mermaid block into a scrolling region holding its source", async () => {
    const { html, frontmatter } = await render(diagram);
    expect(html).toMatch(
      /^<div class="mermaid-diagram" tabindex="0" role="region" aria-label="Scrollable diagram" data-pagefind-ignore[=>]/
    );
    expect(html).toContain('<pre class="mermaid">flowchart LR');
    expect(html).not.toContain("astro-code");
    expect(frontmatter.hasMermaid).toBe(true);
  });

  it("escapes the source", async () => {
    const { html } = await render(diagram);
    expect(html).toContain("A[&#x3C;b>x&#x3C;/b>] --> B");
  });

  it("leaves other code blocks to Shiki and the page unflagged", async () => {
    const { html, frontmatter } = await render("```js\nconst a = 1;\n```");
    expect(html).toContain("astro-code");
    expect(frontmatter.hasMermaid).toBeUndefined();
  });

  it("highlights the block as code when it is off", async () => {
    const { html, frontmatter } = await render(diagram, false);
    expect(html).toContain("astro-code");
    expect(html).not.toContain("mermaid-diagram");
    expect(frontmatter.hasMermaid).toBeUndefined();
  });

  it("imports Mermaid only when it is on", () => {
    const id = mermaidPlugin(true).resolveId("virtual:starglow/mermaid");
    expect(id).toBeDefined();
    expect(mermaidPlugin(true).load(id!)).toContain('import("mermaid")');
    expect(mermaidPlugin(false).load(id!)).not.toContain("mermaid");
  });
});
