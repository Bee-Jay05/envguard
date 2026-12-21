// @ts-check
import { builtinModules } from "node:module";
import { defineConfig, globalIgnores } from "eslint/config";
import { globals, js, tseslint } from "@env-guard/config/eslint";
import { workspaces } from "@env-guard/config/boundaries";

// Files that belong to a tsconfig, so type-aware rules can run on them.
const typedFiles = [
  "apps/*/src/**/*.{ts,tsx}",
  "packages/*/src/**/*.ts",
  "packages/config/*.ts",
];

// Node-only globals, banned where a workspace must also run in the browser.
const nodeGlobals = [
  "process",
  "Buffer",
  "global",
  "require",
  "__dirname",
  "__filename",
];

/**
 * Import restrictions for one workspace's `src/`: its dependency boundary,
 * plus no Node built-ins where it must run in the browser. Everything goes
 * into a single `no-restricted-imports` entry, because a later entry for the
 * same rule replaces an earlier one rather than merging with it.
 *
 * @param {string} name
 * @param {{ dir: string, dependsOn: string[], noNode: boolean }} rule
 * @returns {import("eslint").Linter.Config}
 */
function restrictImports(name, { dir, dependsOn, noNode }) {
  const may = dependsOn.join(", ") || "no other workspace";
  const boundary = `${name} may import ${may} (ADR 0002). To change that, edit packages/config/boundaries.js.`;
  const browser = `${name} also runs in the browser, so it must not use Node built-ins (ADR 0002).`;

  /** @type {{ group: string[], message: string }[]} */
  const patterns = [
    {
      group: ["@env-guard/*", ...dependsOn.map((dep) => `!${dep}`)],
      message: boundary,
    },
    {
      group: ["@env-guard/*/**"],
      message: "Import other workspaces by package name, not a deep path.",
    },
  ];
  if (noNode) patterns.push({ group: ["node:*"], message: browser });

  return {
    name: `env-guard/boundaries/${dir}`,
    files: [`${dir}/src/**`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: noNode
            ? builtinModules.map((mod) => ({ name: mod, message: browser }))
            : [],
          patterns,
        },
      ],
      "no-restricted-globals": noNode
        ? [
            "error",
            ...nodeGlobals.map((global) => ({
              name: global,
              message: browser,
            })),
          ]
        : "off",
    },
  };
}

export default defineConfig(
  globalIgnores(["**/dist/", "**/coverage/", "**/.turbo/", "**/.next/"]),

  js.configs.recommended,
  tseslint.configs.recommended,

  {
    name: "env-guard/all",
    rules: {
      eqeqeq: ["error", "always"],
    },
  },

  {
    // Tooling scripts and config files run in Node.
    name: "env-guard/node-tooling",
    files: ["*.js", "scripts/**/*.js", "packages/config/*.js"],
    languageOptions: { globals: globals.node },
  },

  {
    name: "env-guard/typescript",
    files: ["**/*.{ts,tsx,mts,cts}"],
    rules: {
      // Pairs with verbatimModuleSyntax: type-only imports are erased, so
      // they must be marked, and the fixer marks them.
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
    },
  },

  {
    name: "env-guard/typed",
    files: typedFiles,
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
    },
  },

  Object.entries(workspaces).map(([name, rule]) => restrictImports(name, rule)),
);
