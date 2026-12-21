import { defineConfig } from "vitest/config";
import { coverage } from "@env-guard/config/vitest";

/**
 * Runs every workspace as one Vitest project: `pnpm test:watch`, and the
 * Vitest editor extension. Each project uses its own vitest.config.ts.
 * `pnpm test` runs the workspaces through Turborepo instead.
 *
 * Workspaces import each other's built `dist/`, so run `pnpm build` first.
 */
export default defineConfig({
  test: {
    projects: ["apps/*", "packages/*"],
    coverage: {
      ...coverage,
      include: [
        "apps/*/src/**/*.ts",
        "packages/*/src/**/*.ts",
        "packages/config/boundaries.js",
      ],
      exclude: ["**/*.config.ts", "**/*.test.ts"],
    },
  },
});
