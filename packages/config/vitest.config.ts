import { defineConfig, mergeConfig } from "vitest/config";
import { workspacePreset } from "./vitest.base";

// This workspace has no src/: its files sit at the top level. Coverage
// counts boundaries.js, the only file here with logic; the rest is config.
export default mergeConfig(
  workspacePreset,
  defineConfig({
    test: {
      include: ["*.test.ts"],
      coverage: { include: ["boundaries.js"] },
    },
  }),
);
