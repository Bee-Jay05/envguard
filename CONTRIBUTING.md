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
