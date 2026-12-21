import { defineConfig } from "vitest/config";
import type { CoverageOptions } from "vitest/node";

/**
 * Shared Vitest settings. Each workspace's vitest.config.ts uses this
 * preset, so `pnpm test` (Turborepo) runs every workspace on its own and
 * caches its `coverage/` folder. The root vitest.config.ts runs every
 * workspace as one Vitest project, for watch mode and editors.
 */

/** V8 coverage, reported to the terminal, as HTML, and as lcov for CI tools. */
export const coverage: CoverageOptions = {
  provider: "v8",
  reporter: ["text", "html", "lcov", "json-summary"],
  include: ["src/**/*.ts"],
};

export const workspacePreset = defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    coverage,
  },
});
