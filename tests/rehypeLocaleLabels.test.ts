import { describe, expect, it } from "vitest";
import { rehypeLocaleLabels } from "@/utils/rehypeLocaleLabels";

const labels = {
  en: {
    headingLink: "Link to section: {{heading}}",
    scrollableTable: "Scrollable table",
    scrollableMath: "Scrollable equation",
    scrollableDiagram: "Scrollable diagram",
  },
  ja: {
    headingLink: "このセクションへのリンク: {{heading}}",
    scrollableTable: "スクロールできる表",
    scrollableMath: "スクロールできる数式",
    scrollableDiagram: "スクロールできる図",
  },
};
const plugin = rehypeLocaleLabels({
  labels,
  defaultLocale: "en",
  contentDir: "/site/src/content",
});

const tree = () => ({
  type: "root",
  children: [
    {
      type: "element",
      tagName: "h2",
      children: [
        {
          type: "element",
          tagName: "a",
          properties: {
            className: ["heading-link"],
            ariaLabel: "Link to section: Why not GIFs",
          },
        },
      ],
    },
    {
      type: "element",
      tagName: "div",
      properties: {
        className: ["table-wrapper"],
        ariaLabel: "Scrollable table",
      },
    },
  ],
});
const labelsOf = (node: ReturnType<typeof tree>) => [
  node.children[0]!.children![0]!.properties!.ariaLabel,
  node.children[1]!.properties!.ariaLabel,
];

describe("rehypeLocaleLabels", () => {
  it("rewrites the labels of a translation", () => {
    const node = tree();
    plugin(node, { path: "/site/src/content/blog/ja/2025/x.md" });
    expect(labelsOf(node)).toEqual([
      "このセクションへのリンク: Why not GIFs",
      "スクロールできる表",
    ]);
  });

  it("leaves the default language and other files alone", () => {
    for (const path of [
      "/site/src/content/blog/2025/x.md",
      "/elsewhere/ja/x.md",
      undefined,
    ]) {
      const node = tree();
      plugin(node, { path });
      expect(labelsOf(node)).toEqual([
        "Link to section: Why not GIFs",
        "Scrollable table",
      ]);
    }
  });
});
