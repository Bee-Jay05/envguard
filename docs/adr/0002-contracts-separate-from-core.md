# 0002: Keep `contracts` separate from `core`

- Status: Accepted
- Date: 2026-12-13

## Context

Several packages need to agree on the same data shapes:

- `core` produces findings.
- `cli` turns findings into JSON, SARIF and markdown, and builds the opt-in upload payload.
- `web` receives uploads and displays findings.
- `db` stores finding rows.
- `bench` compares findings against a labelled corpus.

Two constraints from [SCOPE.md](../SCOPE.md) shape where those types live:

1. **The invariant, claim B.** No raw secret value may appear in any serialized output: `Finding[]`, reports, logs, the upload payload or database rows. The raw value exists only inside an internal `RawMatch` type and never in an exported schema (3.1.4).
2. **`core` has zero Node imports**, so that the dashboard's playground can run it entirely in the browser.

If the shared types lived in `core`, then `web` and `db` would depend on the detection engine just to know what a finding looks like. The line between the internal `RawMatch` and the exported `Finding` would also be a naming convention inside one package, enforced only by code review.

## Decision

`packages/contracts` holds every type and schema that crosses a package or process boundary: `Finding`, report shapes, the upload payload, and shared enums such as severity and confidence.

- `contracts` depends on no other workspace package. `core`, `cli`, `db` and `web` depend on `contracts`, and never the reverse.
- `contracts` contains no detection logic, and nothing in it can hold a raw secret value.
- `RawMatch` lives in `core` and is not exported. Converting a `RawMatch` to a `Finding` (redacting the value and computing the fingerprint) happens in `core`, so a raw value cannot reach any type that leaves the package.
- `contracts` has no Node imports, like `core`, so both can run in the browser.

## Alternatives considered

| Option                             | Why not                                                                                                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared types inside `core`         | `web` and `db` would pull in the detection engine to get types. The exported/internal boundary would rest on convention, not on a package boundary.       |
| Each package defines its own types | The CLI's upload payload and the server's expectation of it would drift apart, and the invariant would have to be checked in every copy.                  |
| Generate types from an API spec    | There is no API yet (it arrives in Phase 9), and most consumers (`cli`, `bench`, the playground) never call it. Worth revisiting for the API layer alone. |

## Consequences

**Easier**

- The crown-jewel test (3.6.7, 6.6.5) has one place to check: no exported schema in `contracts` has a field that can carry a raw value.
- `web` and `db` import only `contracts`. Server code never loads the detection engine.
- The upload payload's shape is defined once, so a change to it shows up in the CLI and the server in the same diff.

**Harder**

- One more package to build. `contracts` must build first, which Turborepo handles through `^build` (ADR 0006).
- Changing `Finding` touches two packages: the type in `contracts` and the code that produces it in `core`.
- `contracts` has to stay free of logic. Helpers that creep in will tend to pull dependencies with them.

**Cost to reverse:** low in effort (moving the types into `core` and rewriting imports is mechanical, under a day), but it removes the package boundary that keeps raw values out of exported types. Reversing it should come with another way to enforce claim B.
