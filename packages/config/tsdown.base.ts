import type { UserConfig } from "tsdown";

/**
 * Shared tsdown settings for library workspaces (contracts, core, db).
 * Each library's tsdown.config.ts spreads this and sets its own `platform`.
 *
 * Declarations come from TypeScript 7's declaration API (tsdown's `tsgo`
 * generator), which needs TypeScript 7.1 or later. They follow each
 * library's tsconfig.json, including `declarationMap`.
 */
export const libraryPreset = {
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "es2023",
  sourcemap: true,
  clean: true,
  treeshake: true,
  dts: true,
  // Keep `dist/index.js` on every platform, to match each package's
  // "exports". tsdown would otherwise write `.mjs` for platform "node".
  fixedExtension: false,
} satisfies UserConfig;
