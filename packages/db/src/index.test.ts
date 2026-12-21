import { describe, expect, it } from "vitest";
import { name } from "./index";

describe("@env-guard/db", () => {
  it("exports its package name", () => {
    expect(name).toBe("@env-guard/db");
  });
});
