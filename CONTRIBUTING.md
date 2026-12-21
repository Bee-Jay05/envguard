# Contributing to Env Guard

Thanks for helping. Read [docs/SCOPE.md](docs/SCOPE.md) first: it defines
what is in and out of v1, and the invariant every change must keep.

## Setup

- Node: the version in `.nvmrc` (`nvm use`)
- pnpm: the version pinned in `package.json` (`corepack enable` picks it up)

```bash
pnpm install  # also installs the git hooks (husky)
pnpm build    # all workspaces, via Turborepo
pnpm test     # Vitest in every workspace, with V8 coverage
```

## Tests

- Tests sit next to the code as `src/**/*.test.ts` and import from `vitest`
  explicitly (no globals).
- `pnpm test` runs each workspace through Turborepo and writes its coverage
  report to `<workspace>/coverage/` (open `index.html`). `pnpm test:watch`
  runs every workspace as one Vitest project from the root; run `pnpm build`
  first, because workspaces import each other's built `dist/`.
- Shared settings are in `packages/config/vitest.base.ts`.

## Git hooks

- **pre-commit** runs lint-staged on the staged files: ESLint with `--fix`,
  then Prettier, and `pnpm check:boundaries` when a `package.json` changes.
- **commit-msg** runs commitlint (see below).

Typecheck and tests are not in the hooks; CI runs them.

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
- **Workspaces may depend only on what
  [`packages/config/boundaries.js`](packages/config/boundaries.js) allows**
  (ADR 0002): for example, `contracts` depends on nothing and `core` only on
  `contracts`. `pnpm lint` checks every `package.json` against it
  (`pnpm check:boundaries`) and ESLint checks the imports in each `src/`.
  `contracts` and `core` also run in the browser, so they cannot import Node
  built-ins or use globals such as `process` and `Buffer`.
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
  `type(scope): subject`, with a scope where it helps (`feat(core): ...`,
  `fix(cli): ...`). Types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`,
  `perf`, `refactor`, `revert`, `style`, `test`. commitlint checks this in the
  commit-msg hook and on every commit in a pull request.
- Keep each PR to one concern, and say how you tested it.
- Work on a branch and open a PR against `main`.
