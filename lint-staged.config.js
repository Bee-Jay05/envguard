// @ts-check

/**
 * Runs on staged files before each commit (.husky/pre-commit). Typecheck and
 * tests stay in CI: they cover the whole graph and are too slow for a hook.
 *
 * @type {import("lint-staged").Configuration}
 */
export default {
  // One entry per file type: lint-staged runs entries in parallel, so two
  // entries that write the same file would race.
  "*.{js,mjs,cjs,ts,mts,cts,tsx}": [
    "eslint --fix --no-warn-ignored",
    "prettier --write",
  ],
  "*.{json,jsonc,md,yml,yaml,css,html}": "prettier --write",
  // Read-only, so it can share files with the entry above.
  "**/package.json": () => "pnpm check:boundaries",
};
