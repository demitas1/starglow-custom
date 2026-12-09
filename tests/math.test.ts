import { describe, expect, it } from "vitest";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { rehypeMathDisplay, remarkMathFlag } from "@/utils/math";

// The math part of the processor in astro.config.ts, with and without
// features.math.
const render = async (markdown: string, math = true) => {
  const processor = await createMarkdownProcessor({
    syntaxHighlight: false,
    remarkPlugins: math ? [remarkMath, remarkMathFlag] : [],
    rehypePlugins: math
      ? [rehypeKatex, [rehypeMathDisplay, { label: "Scrollable equation" }]]
      : [],
  });
  const { code, metadata } = await processor.render(markdown);
  return { html: code, frontmatter: metadata.frontmatter };
};

describe("features.math", () => {
  it("renders inline math and flags the page", async () => {
    const { html, frontmatter } = await render("Area is $\\pi r^2$.");
    expect(html).toContain('class="katex"');
    expect(html).not.toContain("math-display");
    expect(frontmatter.hasMath).toBe(true);
  });

  it("wraps a display equation in a focusable scrolling region", async () => {
    const { html } = await render("$$\nE = mc^2\n$$");
    expect(html).toMatch(
      /<div class="math-display" tabindex="0" role="region" aria-label="Scrollable equation"><span class="katex-display">/
    );
  });

  it("keeps the MathML copy out of the search index", async () => {
    const { html } = await render("$x$");
    // Serialised as ="" here and ="true" by Astro; Pagefind only needs it set.
    expect(html).toMatch(/<span class="katex-mathml" data-pagefind-ignore[=>]/);
  });

  it("leaves a page without math unflagged", async () => {
    const { html, frontmatter } = await render("No `$x$` math here.");
    expect(html).not.toContain("katex");
    expect(frontmatter.hasMath).toBeUndefined();
  });

  it("keeps a dollar sign as text when it is off", async () => {
    const { html, frontmatter } = await render("It costs $5 or $10.", false);
    expect(html).toContain("It costs $5 or $10.");
    expect(frontmatter.hasMath).toBeUndefined();
  });
});
