import { defineConfig } from "tsdown";
import { libraryPreset } from "@env-guard/config/tsdown";

// Must run in the browser too, so no Node built-ins.
export default defineConfig({ ...libraryPreset, platform: "neutral" });
