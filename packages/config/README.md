# @env-guard/config

Shared tooling config (TypeScript, lint) for every workspace.

| Export                                 | What it is                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| `@env-guard/config/tsconfig.base.json` | Base `tsconfig` every workspace extends                                      |
| `@env-guard/config/tsup`               | Shared tsup preset for the libraries                                         |
| `@env-guard/config/prettier`           | Prettier settings, re-exported by the root `prettier.config.js`              |
| `@env-guard/config/eslint`             | ESLint plugins (`js`, `tseslint`, `globals`) for the root `eslint.config.js` |
| `@env-guard/config/vitest`             | Vitest preset and V8 coverage settings                                       |
| `@env-guard/config/boundaries`         | Which workspace may depend on which (ADR 0002)                               |

This workspace depends on TypeScript 6 as well as the root's TypeScript 7:
typescript-eslint needs the classic compiler API, which TypeScript 7 does not
ship. Only typescript-eslint sees that copy; `tsc` everywhere is TypeScript 7,
including this workspace's own `typecheck`.
