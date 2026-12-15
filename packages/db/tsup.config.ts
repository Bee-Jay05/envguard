import { defineConfig } from "tsup";
import { libraryPreset } from "@env-guard/config/tsup";

// Schema and migrations run on the server.
export default defineConfig({ ...libraryPreset, platform: "node" });
