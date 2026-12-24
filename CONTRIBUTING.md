# Contributing to Env Guard

Thanks for helping. Read [docs/SCOPE.md](docs/SCOPE.md) first: it defines
what is in and out of v1, and the invariant every change must keep.

## Setup

- Node: the version in `.nvmrc` (`nvm use`)
- pnpm: the version pinned in `package.json` (`corepack enable` picks it up)

```bash
pnpm install
pnpm build    # all workspaces, via Turborepo
pnpm test
```

## Layout

| Path                 | What lives there                                     |
| -------------------- | ---------------------------------------------------- |
| `apps/web`           | Dashboard web app                                    |
| `packages/contracts` | Shared schemas and types (`Finding`, upload payload) |
| `packages/core`      | Detection engine; no Node imports                    |
| `packages/cli`       | The `npx`-runnable scanner CLI                       |
| `packages/db`        | Database schema and migrations for the dashboard     |
| `packages/bench`     | Benchmark harness and labelled corpus                |
| `packages/config`    | Shared tooling config (TypeScript, lint)             |
| `docs/adr`           | Architecture decision records                        |

## Imports

- **Between workspaces, import by package name**: `@env-guard/contracts`,
  never a relative path into another workspace or a deep path such as
  `@env-guard/contracts/src/...`. The workspace must be listed in your
  `package.json` dependencies. `pnpm typecheck` rejects the other forms.
- **`core` cannot read files or use the network.** It runs in the browser
  too, and the CLI does all I/O and passes contents in. `pnpm lint` rejects
  imports such as `node:fs`, `node:http` or `axios` in `packages/core/src`,
  and globals such as `fetch`. The list is in `eslint.config.mjs`.
- **The `@/*` alias is for `apps/web` only** (it maps to `apps/web/src`).
  Libraries use relative imports inside their own `src`: `tsc` does not
  rewrite aliases in the `.d.ts` files it emits, so an alias there would
  break for every consumer.
- **Libraries (`contracts`, `core`, `db`) build to ESM with declarations**
  (`dist/index.js` and `dist/index.d.ts`). Run `pnpm build` once after
  cloning so editors can resolve them.

## Ground rules

- **Never commit a real secret**, not even in a test fixture. Use obviously
  fake values (`AKIAEXAMPLE...`, `sk_test_fake...`) and commit
  `.env.example`, never `.env`. If a real one slips in, rotate it first;
  deleting it from the repo does not undo the exposure.
- **Keep the invariant.** No change may send a raw secret over the network or
  write one to any serialized output. See `SECURITY.md`.
- **Scope changes need a PR** that says what moved and why. A change that
  reverses a decision costing more than a day to undo also needs an ADR.

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/):
  `feat:`, `fix:`, `docs:`, `build:`, `ci:`, `chore:`, with a scope where it
  helps (`feat(core): ...`, `fix(cli): ...`).
- Keep each PR to one concern, and say how you tested it.
- Work on a branch and open a PR against `main`.
