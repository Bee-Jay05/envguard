// Checks every workspace's package.json against the dependency boundaries
// in packages/config/boundaries.js. Run with `pnpm check:boundaries`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { toolingWorkspace, workspaces } from "@env-guard/config/boundaries";

const root = join(import.meta.dirname, "..");
const BOUNDARIES = "packages/config/boundaries.js";
const runtimeFields = [
  "dependencies",
  "peerDependencies",
  "optionalDependencies",
];

/** @type {{ name: string, path: string }[]} */
const found = JSON.parse(
  execFileSync("pnpm", ["ls", "--recursive", "--depth", "-1", "--json"], {
    cwd: root,
    encoding: "utf8",
  }),
).filter((/** @type {{ path: string }} */ w) => w.path !== root);

const errors = [];
const seen = new Set();

for (const { name, path } of found) {
  const dir = relative(root, path);
  const rule = workspaces[name];
  seen.add(name);
  if (!rule) {
    errors.push(`${name} (${dir}) is not listed in ${BOUNDARIES}.`);
    continue;
  }
  if (rule.dir !== dir) {
    errors.push(`${name} is at ${dir}, but ${BOUNDARIES} says ${rule.dir}.`);
  }

  const manifest = JSON.parse(readFileSync(join(path, "package.json"), "utf8"));
  const check = (field, allowed) => {
    for (const dep of Object.keys(manifest[field] ?? {})) {
      if (dep.startsWith("@env-guard/") && !allowed.includes(dep)) {
        const may = rule.dependsOn.join(", ") || "no other workspace";
        errors.push(
          `${name} must not depend on ${dep} (${field}). It may use: ${may}.`,
        );
      }
    }
  };
  for (const field of runtimeFields) check(field, rule.dependsOn);
  check("devDependencies", [...rule.dependsOn, toolingWorkspace]);
}

for (const name of Object.keys(workspaces)) {
  if (!seen.has(name)) {
    errors.push(`${BOUNDARIES} lists ${name}, but no such workspace exists.`);
  }
}

if (errors.length > 0) {
  console.error("Package dependency boundaries (ADR 0002):");
  for (const error of errors) console.error(`  ✗ ${error}`);
  console.error(`\nIf a change is intended, update ${BOUNDARIES}.`);
  process.exit(1);
}
console.log(`Dependency boundaries OK (${found.length} workspaces).`);
