import { describe, expect, it } from "vitest";
import storybook from "../.storybook/main";

describe("Storybook build isolation", () => {
  it("does not run the Obsidian manifest packaging hook", async () => {
    const config = await storybook.viteFinal?.({
      plugins: [{ name: "orbit-manifest" }, { name: "storybook-preview" }]
    } as Parameters<NonNullable<typeof storybook.viteFinal>>[0], {} as never);
    expect(config?.plugins?.map((plugin) => plugin && typeof plugin === "object" && "name" in plugin && plugin.name)).toEqual(["storybook-preview"]);
  });
});
