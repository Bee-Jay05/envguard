/**
 * The TypeScript parser for the root eslint.config.mjs.
 *
 * @typescript-eslint/parser needs the classic TypeScript compiler API, which
 * TypeScript 7 does not ship. So this workspace depends on TypeScript 6, and
 * the parser is imported here so that it resolves that copy. `tsc`
 * everywhere, including this workspace's `typecheck`, is the root's
 * TypeScript 7.
 */
export { default as parser } from "@typescript-eslint/parser";
