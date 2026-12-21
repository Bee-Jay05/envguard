import type { Options } from "tsup";

/**
 * Shared tsup settings for library workspaces (contracts, core, db).
 * Each library's tsup.config.ts spreads this and sets its own `platform`.
 *
 * tsup's own `dts` option needs the TypeScript compiler API, which
 * TypeScript 7 does not ship. So tsup bundles the JavaScript and `tsc`
 * writes the declarations after each build (watch mode included), from
 * tsconfig.build.json so test files stay out of `dist`.
 */
export const libraryPreset = {
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "es2023",
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
  dts: false,
  onSuccess: "tsc --emitDeclarationOnly -p tsconfig.build.json",
} satisfies Options;
