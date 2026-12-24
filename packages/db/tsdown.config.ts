import { defineConfig } from "tsdown";
import { libraryPreset } from "@env-guard/config/tsdown";

// Schema and migrations run on the server.
export default defineConfig({ ...libraryPreset, platform: "node" });
