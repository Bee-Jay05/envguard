// @ts-check

/**
 * Which workspace may depend on which (ADR 0002). One list, read by:
 *
 * - the root eslint.config.js, which restricts imports in each `src/`
 * - scripts/check-boundaries.js, which checks every package.json
 *
 * A new workspace must be added here, or `pnpm check:boundaries` fails.
 *
 * `dependsOn`: the workspaces it may use. Anything else is off limits.
 * `noNode`: it must also run in the browser, so no Node built-ins.
 *
 * Every workspace may also list @env-guard/config as a devDependency.
 *
 * @type {Record<string, { dir: string, dependsOn: string[], noNode: boolean }>}
 */
export const workspaces = {
  "@env-guard/contracts": {
    dir: "packages/contracts",
    dependsOn: [],
    noNode: true,
  },
  "@env-guard/core": {
    dir: "packages/core",
    dependsOn: ["@env-guard/contracts"],
    noNode: true,
  },
  "@env-guard/cli": {
    dir: "packages/cli",
    dependsOn: ["@env-guard/contracts", "@env-guard/core"],
    noNode: false,
  },
  "@env-guard/db": {
    dir: "packages/db",
    dependsOn: ["@env-guard/contracts"],
    noNode: false,
  },
  "@env-guard/bench": {
    dir: "packages/bench",
    dependsOn: ["@env-guard/contracts", "@env-guard/core"],
    noNode: false,
  },
  "@env-guard/web": {
    dir: "apps/web",
    dependsOn: ["@env-guard/contracts"],
    noNode: false,
  },
  "@env-guard/config": {
    dir: "packages/config",
    dependsOn: [],
    noNode: false,
  },
};

/** Tooling config: allowed as a devDependency of any workspace. */
export const toolingWorkspace = "@env-guard/config";
