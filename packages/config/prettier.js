// @ts-check

/**
 * Shared Prettier settings for the whole repo, re-exported by the root
 * prettier.config.js. Prettier runs once at the root, not per workspace
 * (ADR 0006).
 *
 * These are Prettier's defaults, written out so the house style is visible
 * in one place. They match .editorconfig.
 *
 * @type {import("prettier").Config}
 */
export default {
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  endOfLine: "lf",
};
