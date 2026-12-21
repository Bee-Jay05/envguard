import { describe, expectTypeOf, it } from "vitest";
import type { Finding, Severity } from "./index";

// Type-level tests: Vitest runs them, and `pnpm typecheck` fails if they
// stop holding.
describe("Finding", () => {
  it("has exactly the agreed fields, so no field can carry a raw secret", () => {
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

  it("uses the shared severity scale", () => {
    expectTypeOf<Finding["severity"]>().toEqualTypeOf<Severity>();
  });
});
