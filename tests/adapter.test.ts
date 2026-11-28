import { describe, expect, it } from "vitest";
import { localDate, safeFrontmatter } from "../plugin/src/adapters/obsidian/dto";

describe("Obsidian DTO conversion", () => {
  it("normalises scalar and array frontmatter without cache positions", () => {
    expect(safeFrontmatter({ status: "active", tags: ["one", "two"], position: { start: 1 } })).toEqual({
      status: "active",
      tags: "one, two"
    });
  });

  it("uses local calendar dates instead of UTC dates", () => {
    expect(localDate(new Date(2026, 10, 28, 23, 30))).toBe("2026-11-28");
  });
});
