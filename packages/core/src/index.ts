/** Detection engine entry point. Must not import Node built-ins. */
import type { Finding, Severity } from "@env-guard/contracts";

export const name = "@env-guard/core";

/** Placeholder until real rules exist: proves the contracts types resolve. */
export function countBySeverity(
  findings: readonly Finding[],
): Record<Severity, number> {
  const counts: Record<Severity, number> = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  };
  for (const finding of findings) counts[finding.severity] += 1;
  return counts;
}
