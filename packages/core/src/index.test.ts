import { describe, expect, it } from "vitest";
import type { Finding } from "@env-guard/contracts";
import { countBySeverity } from "./index";

function finding(severity: Finding["severity"]): Finding {
  return {
    ruleId: "test-rule",
    severity,
    file: "src/example.ts",
    line: 1,
    redacted: "AKIA****",
    fingerprint: "fp",
  };
}

describe("countBySeverity", () => {
  it("counts findings per severity, including severities with none", () => {
    const counts = countBySeverity([
      finding("high"),
      finding("high"),
      finding("low"),
    ]);
    expect(counts).toEqual({ low: 1, medium: 0, high: 2, critical: 0 });
  });
});
