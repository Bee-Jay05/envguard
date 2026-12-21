/**
 * ESLint plugins for the root eslint.config.js.
 *
 * typescript-eslint needs the classic TypeScript compiler API, which
 * TypeScript 7 does not ship. So this workspace depends on TypeScript 6,
 * and typescript-eslint is imported here so that it resolves that copy.
 * The root keeps TypeScript 7 for `tsc`.
 */
export { default as js } from "@eslint/js";
export { default as tseslint } from "typescript-eslint";
export { default as globals } from "globals";
