import { defineConfig } from "tsup";
import { libraryPreset } from "@env-guard/config/tsup";

// Types and schemas only; usable from Node and the browser.
export default defineConfig({ ...libraryPreset, platform: "neutral" });
