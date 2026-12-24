import { describe, expect, it } from "vitest";
import { libraryPreset } from "./tsdown.base";

describe("libraryPreset", () => {
  it("builds dist/index.js with declarations, as each library's exports expect", () => {
    expect(libraryPreset).toMatchObject({
      entry: ["src/index.ts"],
      format: ["esm"],
      dts: true,
      fixedExtension: false,
    });
  });
});
