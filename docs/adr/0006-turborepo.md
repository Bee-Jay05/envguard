# 0006: Use Turborepo to run tasks across the monorepo

- Status: Accepted
- Date: 2026-12-13

## Context

Env Guard is a pnpm workspace with seven packages, and they depend on each other:

```
contracts ─┬─> core ─┬─> cli
           │         └─> bench
           ├─> db
           └─> web
```

(`cli` also depends on `contracts` directly. `config` has no dependencies yet.)

Every `build`, `lint`, `typecheck` and `test` run has to:

- run each package's task after the packages it depends on (ADR 0002 makes `contracts` the root of this graph);
- skip packages whose inputs have not changed, both locally and in CI, so a docs-only change does not rebuild the Next.js app;
- handle a Next.js app (`apps/web`) alongside plain TypeScript libraries.

pnpm already installs and links workspace packages. The open question was what runs tasks across them.

## Decision

Use **Turborepo 2** as the task runner, on top of pnpm workspaces. pnpm installs and links packages, and Turborepo orders, runs and caches tasks. The root `package.json` scripts (`build`, `dev`, `lint`, `typecheck`, `test`) call `turbo run <task>`.

`turbo.json`:

- `build` depends on `^build` (each package's dependencies build first) and caches `dist/**` and `.next/**`, excluding `.next/cache/**`, which is Next.js's own incremental cache: large and machine-specific.
- `lint`, `typecheck` and `test` depend on `^build`. `test` caches `coverage/**`.
- `dev` is persistent and never cached.

Formatting (`pnpm format`) runs Prettier once at the root, not through Turborepo, because it covers the whole repo rather than individual packages.

Remote caching stays off. Turning it on uploads build artifacts to a third party, so it needs its own decision (see Consequences).

## Alternatives considered

| Option                             | Why not                                                                                                                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm alone (`pnpm -r run build`)   | Runs packages in dependency order, but caches nothing: every run rebuilds every package. Fine for seven packages today; slow in CI once `web` and `bench` get real builds. |
| Nx                                 | Caches and orders tasks too, and adds generators, plugins and inferred project graphs. More concepts and configuration than seven packages need.                           |
| Hand-written scripts or a Makefile | Build order has to be maintained by hand as packages are added, and there is no caching.                                                                                   |
| Lerna                              | Its strengths are versioning and publishing many packages; task running is now delegated to Nx. Env Guard publishes one npm package.                                       |

## Consequences

**Easier**

- One command builds everything in the right order. In a test with dummy build scripts, `contracts` built before `web`, and a second run with the outputs deleted came entirely from the cache (`FULL TURBO`, 80 ms), restoring `dist/` and `.next/` but not `.next/cache/`.
- CI can limit runs to changed packages with `--filter` or `--affected`.
- The whole configuration is one short file.

**Harder**

- Cache correctness depends on declared outputs and inputs. A missing `outputs` entry means a cache hit restores nothing. An environment variable that changes a build (for example a `NEXT_PUBLIC_` value) must be listed under `env` in `turbo.json`, or a cache hit can serve a build made with different values.
- Turborepo needs `pnpm` on the PATH to run tasks; `corepack enable` provides it.
- **Turborepo sends anonymous usage telemetry by default.** SCOPE.md rules out telemetry in Env Guard itself; this is a developer tool, not the product, but contributors may want it off. Run `turbo telemetry disable`, or set `TURBO_TELEMETRY_DISABLED=1` (CI should set it).
- **Remote caching needs its own ADR before it is turned on.** It uploads build outputs to a third party. Build outputs should never contain scanned secrets, but test fixtures, benchmark corpora and baked-in environment values all need checking first.

**Cost to reverse:** low. Turborepo is configured only in `turbo.json` and the root scripts. Replacing it with `pnpm -r run <task>` takes under an hour and loses only caching.
