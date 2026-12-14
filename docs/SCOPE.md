# Env Guard: Scope

Status: Draft v1 · Last updated: 2026-12-01 · Source: Master Sheet v1 + Build Roadmap (locked decisions)

Any change to this file needs a PR that states what moved and why. If a change reverses a decision that costs more than a day to undo, it also gets an ADR (see ADR 0003).

---

## 1. Product in one sentence

A friendly secrets and environment checker that tells you not just what is wrong, but why it matters and what to do next.

## 2. The invariant

Every later design must satisfy this. It is split into two claims so each one can be tested.

> **Raw secrets never leave the machine that runs the scanner.**

| Claim                    | Meaning                                                                                                                                                                                                                            | Enforced by                                                                                                                                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Network**           | No raw secret value is ever sent over a network. The only data that can leave is the upload payload (section 6), and only when the user opts in.                                                                                   | Phase 6: payload self-scan before upload (6.8.3) and `--dry-run`. Phase 8: hardened-run CI test with `--network none` (8.5.1). Phase 9: server-side paranoid check (9.6.3).                                                                                                 |
| **B. Serialized output** | No raw secret value appears in any serialized output: `Finding[]`, JSON report, SARIF, markdown, logs, upload payload, database rows. Only a redacted preview (at most 25% of the value, per 3.6.1) and an HMAC fingerprint exist. | Phase 3: crown-jewel test on `Finding[]` (3.6.7). Phase 6: same test on every output format (6.6.5). Phase 7: same assertion on staged and history findings. Phase 9: storage-level search of every column (9.9.4). Phase 12: threat model links each mitigation to a test. |

Definition: a **raw secret** is the matched credential value exactly as it appears in the scanned source. The raw value exists only inside an internal `RawMatch` type and never in an exported schema (3.1.4).

## 3. In scope

### 3.1 CLI scanner (Master Sheet 5.1)

- Scan the current directory or a given path
- Scan git history (past commits) and the working tree
- Scan staged files only (pre-commit hook)
- Output formats: pretty terminal, JSON, SARIF 2.1.0, markdown summary
- Exit codes that let CI fail a build above a chosen severity
- Ignore rules via `.envguardignore` and inline directives
- Baseline support, so teams can adopt the tool on a messy repo
- Opt-in upload of scan metadata to the dashboard with an API token

### 3.2 Secret detection (5.2)

- Pattern rules for well-known formats (AWS, GitHub, Stripe, Paystack, Flutterwave, Google API, Slack, JWT, PEM private keys, database URLs with passwords, own `egt_` tokens)
- Entropy detection for high-randomness values on suspicious variable names
- Allowlisting for known false positives
- Severity (critical, high, medium, low, info) plus a separate confidence level

### 3.3 Environment checks (5.3)

- Extract env variable references from JS/TS (regex v1, AST only if benchmarks justify it)
- Used-but-undocumented and documented-but-unused variables vs `.env.example`
- Real `.env` not covered by `.gitignore`, or tracked by git
- Secret-looking variables behind client-exposed prefixes (`NEXT_PUBLIC_`, `VITE_`, etc.)
- Empty-value and placeholder-left hints on real `.env` files
- Python extractor as a **plugin proof only** (shows the extractor interface works)

### 3.4 Risk explanations (5.4)

- Per finding: what it is, what an attacker can do, whether it is in git history, ordered fix steps, provider rotation links
- Explanations live in code (ADR 0004), not in the database

### 3.5 Web dashboard (5.5, adapted)

- Sign in with GitHub (identity and email only; no repository access)
- Projects created explicitly in the dashboard (replaces "connect repositories")
- Scan history, findings list with filters, finding detail with explanation and fix guide
- Mark findings resolved, ignored, or false positive, with an audit trail
- Overview page with trend charts and a documented health-score formula
- API token management for the CLI
- Public read-only demo route
- In-browser playground running core entirely client-side
- Account data export and account deletion

### 3.6 Distribution and templates (5.6, partial)

- npm package, runnable via `npx`
- CLI Docker image (multi-arch, non-root, works offline)
- GitHub Action, pre-commit hook, Husky/lefthook/GitLab snippets
- Production web image, compose stack, deployment to a container host

## 4. Non-goals

**Deferred and documented as future work** (each needs a threat-model update before it is built):

| Item                                 | Why deferred                                                          |
| ------------------------------------ | --------------------------------------------------------------------- |
| Background worker and job queue      | Removes server-side raw-secret exposure; about 30% less work          |
| Webhooks                             | Depends on the worker                                                 |
| GitHub App / repository OAuth access | Would require storing repo credentials; breaks the invariant's spirit |
| Pull request comments                | Depends on webhooks and the GitHub App                                |
| Server-side scans                    | Would put raw secrets on a server (violates the invariant)            |

**Never in v1:**

- Automatic rewriting of git history (the app shows commands and warnings only)
- Languages beyond JS/TS for env detection (Python only as a plugin proof)
- A secrets manager or vault
- A replacement for enterprise scanners
- A general vulnerability or dependency scanner
- Telemetry of any kind
- Scanning unreachable git objects by default (`--include-unreachable` is a stretch)

## 5. Decisions locked (resolves Master Sheet section 13)

| Question     | Decision                                                                       |
| ------------ | ------------------------------------------------------------------------------ |
| Name         | Working title "Env Guard"; final npm / GitHub / GHCR name: **TBD (Phase 1.2)** |
| Languages    | JS/TS first, Python as a plugin proof                                          |
| Worker       | None in v1                                                                     |
| History scan | Local only                                                                     |
| License      | MIT                                                                            |

Changes to the Master Sheet (tooling, schemas, rules in code, authorization, hosting, fingerprints, health score) are listed in the roadmap's "Locked decisions" table. Each gets an ADR when its phase begins.

## 6. What may leave the machine (opt-in upload)

Uploaded only with `--upload`: rule id, severity, confidence, redacted snippet, HMAC fingerprint, file path, line number, commit SHA and date, scan summary counts, tool version.

Never uploaded: raw secrets, author names or emails, file contents, the project key.

**Known residual risk:** file paths and rule ids can reveal internal structure. This is stated in the privacy doc (Phase 12).

## 7. Known limits (stated up front)

- Secrets split across lines or commits are undetectable
- `git commit --no-verify` bypasses the pre-commit hook; CI is the backstop
- Shallow clones hide history; the CLI warns
- A lost project key makes existing findings look new in the dashboard
- Regex and entropy detection will have false positives and false negatives; the benchmark quantifies both

## 8. v1 success criteria

Targets are **blank on purpose**. Numbers set before measuring are guesses. Fill these in after the first benchmark run.

| Metric                       | How it is measured                             | Baseline | Target | Filled in   |
| ---------------------------- | ---------------------------------------------- | -------- | ------ | ----------- |
| Precision (dev set)          | Benchmark harness, labelled corpus (4.4)       | TBD      | TBD    | Phase 4     |
| Recall (dev set)             | Same                                           | TBD      | TBD    | Phase 4     |
| Precision / recall (holdout) | Run once at release                            | TBD      | n/a    | Phase 4.6   |
| Scan time on pinned repo     | Wall clock, pinned commit SHA, stated hardware | TBD      | TBD    | Phase 4     |
| npm install size             | `npm pack` + install, unpacked size            | TBD      | TBD    | Phase 8.1.3 |
| `npx` cold-start time        | Fresh container, no cache, stated Node version | TBD      | TBD    | Phase 8.1.3 |
| CLI image size               | `docker images` + `dive`                       | TBD      | TBD    | Phase 8.4.9 |

Non-numeric criteria:

- Every finding carries a clear, accurate explanation and fix
- `npx` works from a clean machine with one command
- Dashboard shows scan history and finding status
- Core is tested (target at least 90% coverage) and has zero Node imports

## 9. Ship lines

| Line             | Phases   | What exists                                                                                      |
| ---------------- | -------- | ------------------------------------------------------------------------------------------------ |
| **M1 Scanner**   | 1 to 8   | Core engine, benchmarks, env checks, CLI, history scan, npm package, Docker image, GitHub Action |
| **M2 Dashboard** | 9 to 11  | Database, API, dashboard, web image, compose stack, deployment                                   |
| **M3 Polish**    | 12 to 13 | Threat model, hardening, README, demo, case study                                                |

If time runs short, stop after M1 and write the README. The cut order and the never-cut list live in the roadmap (Appendix C).
