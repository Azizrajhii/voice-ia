import { describe, expect, it } from "vitest";
import { parseBlocks, stripMarkdown } from "./markdown";

describe("stripMarkdown", () => {
  it("removes emphasis markers but keeps the words", () => {
    expect(stripMarkdown("Visit **Sidi Bou Saïd** or *Djerba*.")).toBe(
      "Visit Sidi Bou Saïd or Djerba.",
    );
  });

  it("drops list bullets and headings", () => {
    expect(stripMarkdown("## Plan\n- Couscous\n- Lablebi")).toBe("Plan\nCouscous\nLablebi");
  });
});

describe("parseBlocks", () => {
  it("groups consecutive bullets into one list", () => {
    const blocks = parseBlocks("Options:\n- Tunis\n- Sousse\n\nBon voyage");
    expect(blocks.map((b) => b.kind)).toEqual(["p", "ul", "p"]);
    expect(blocks[1]).toEqual({ kind: "ul", items: ["Tunis", "Sousse"] });
  });

  it("recognises numbered lists", () => {
    expect(parseBlocks("1. One\n2. Two")).toEqual([{ kind: "ol", items: ["One", "Two"] }]);
  });
});
