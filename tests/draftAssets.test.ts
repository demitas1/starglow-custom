import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { findDraftOnlyAssets } from "../scripts/draft-assets.ts";

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "draft-assets-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** A note whose only image is its `cover`, and that image built into dist. */
function noteWithCover(draft: boolean) {
  const notes = join(root, "content/notes/2026");
  mkdirSync(join(notes, "_assets"), { recursive: true });
  writeFileSync(join(notes, "_assets/cover.png"), "cover bytes");
  writeFileSync(
    join(notes, "a-note.md"),
    [
      "---",
      "title: A note",
      "cover: ./_assets/cover.png",
      "coverAlt: A cover",
      `draft: ${draft}`,
      "---",
      "",
      "Text.",
    ].join("\n")
  );
  mkdirSync(join(root, "dist/_astro"), { recursive: true });
  writeFileSync(join(root, "dist/_astro/cover.Ab12_x.png"), "cover bytes");
  writeFileSync(join(root, "dist/_astro/cover.Ab12_x_Zq9.webp"), "variant");
  mkdirSync(join(root, "assets"));
}

const find = () =>
  findDraftOnlyAssets(
    join(root, "dist"),
    join(root, "content"),
    join(root, "assets")
  ).map(file => file.slice(join(root, "dist/_astro").length + 1));

describe("findDraftOnlyAssets", () => {
  it("finds the cover of a draft and its optimized variants", () => {
    noteWithCover(true);
    expect(find()).toEqual(["cover.Ab12_x.png", "cover.Ab12_x_Zq9.webp"]);
  });

  it("keeps the cover of a published entry", () => {
    noteWithCover(false);
    expect(find()).toEqual([]);
  });
});
