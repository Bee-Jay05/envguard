// @ts-check
import { parser } from "@env-guard/config/eslint";

const coreFiles = ["packages/core/src/**/*.ts"];

/**
 * Modules core must not import. Core runs in the browser too, and it only
 * ever receives file contents from its caller (the CLI does all I/O). Keeping
 * file and network access out of core helps keep raw secrets on the machine
 * that runs the scanner (SCOPE.md, section 2).
 */
const fileAndNetworkModules = {
  "reads or writes files": ["fs", "fs/promises", "sqlite", "wasi"],
  "uses the network": [
    "net",
    "tls",
    "http",
    "https",
    "http2",
    "dgram",
    "dns",
    "dns/promises",
    "inspector",
    "inspector/promises",
  ],
  "can read files or use the network through another process or loaded code": [
    "child_process",
    "worker_threads",
    "cluster",
    "module",
  ],
};

/** Common npm packages that read files or use the network. */
const fileAndNetworkPackages = [
  "fs-extra",
  "graceful-fs",
  "glob",
  "fast-glob",
  "tinyglobby",
  "chokidar",
  "axios",
  "node-fetch",
  "cross-fetch",
  "isomorphic-fetch",
  "undici",
  "got",
  "ky",
  "superagent",
  "ws",
];

const why =
  "Core must not read files or use the network: the CLI does all I/O and passes contents in.";

const restrictedPaths = [
  ...Object.entries(fileAndNetworkModules).flatMap(([what, modules]) =>
    modules.flatMap((mod) =>
      [mod, `node:${mod}`].map((name) => ({
        name,
        message: `${name} ${what}. ${why}`,
      })),
    ),
  ),
  ...fileAndNetworkPackages.map((name) => ({ name, message: why })),
];

// The same list, for `await import("node:fs")`, which no-restricted-imports
// does not see.
const names = restrictedPaths.map(({ name }) =>
  name.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"),
);
const dynamicImport = `ImportExpression > Literal[value=/^(${names.join("|")})$/]`;

export default [
  {
    files: ["**/*.ts"],
    languageOptions: { parser },
  },
  {
    name: "env-guard/core-no-file-or-network-access",
    files: coreFiles,
    rules: {
      "no-restricted-imports": ["error", { paths: restrictedPaths }],
      "no-restricted-syntax": [
        "error",
        { selector: dynamicImport, message: why },
      ],
      // Browser and Node network APIs that need no import.
      "no-restricted-globals": [
        "error",
        ...["fetch", "XMLHttpRequest", "WebSocket", "EventSource"].map(
          (name) => ({ name, message: why }),
        ),
      ],
      "no-restricted-properties": [
        "error",
        ...["globalThis", "window", "self"].map((object) => ({
          object,
          property: "fetch",
          message: why,
        })),
        { object: "navigator", property: "sendBeacon", message: why },
      ],
    },
  },
];
