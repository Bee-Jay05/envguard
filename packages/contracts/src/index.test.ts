import { describe, expectTypeOf, it } from "vitest";
import type { Finding } from "./index";

// A type-level test: Vitest runs it, and `pnpm typecheck` fails if it stops
// holding. Adding a field to Finding (say, one that could carry a raw secret)
// is then a deliberate change to this test.
describe("Finding", () => {
  it("has exactly the agreed fields", () => {
    expectTypeOf<keyof Finding>().toEqualTypeOf<
      | "ruleId"
      | "severity"
      | "file"
      | "line"
      | "redacted"
      | "fingerprint"
      | "commit"
    >();
  });
});
