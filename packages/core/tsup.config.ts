import { defineConfig } from "tsup";
import { libraryPreset } from "@env-guard/config/tsup";

// Must run in the browser too, so no Node built-ins.
export default defineConfig({ ...libraryPreset, platform: "neutral" });
