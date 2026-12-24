import { defineConfig } from "tsdown";
import { libraryPreset } from "@env-guard/config/tsdown";

// Types and schemas only; usable from Node and the browser.
export default defineConfig({ ...libraryPreset, platform: "neutral" });
