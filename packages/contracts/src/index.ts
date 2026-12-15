/** How serious a finding is. */
export type Severity = "low" | "medium" | "high" | "critical";

/**
 * A single problem found by a scan.
 * Never carries the raw secret value: only a redacted preview and a fingerprint.
 */
export interface Finding {
  readonly ruleId: string;
  readonly severity: Severity;
  readonly file: string;
  readonly line: number;
  readonly redacted: string;
  readonly fingerprint: string;
  readonly commit?: string;
}
