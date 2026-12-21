import { describe, expect, it } from "vitest";
import { workspaces } from "./boundaries.js";

const names = Object.keys(workspaces);

describe("dependency boundaries", () => {
  it("only refer to workspaces that are listed", () => {
    for (const { dependsOn } of Object.values(workspaces)) {
      for (const dep of dependsOn) expect(names).toContain(dep);
    }
  });

  it("form no cycles", () => {
    const visiting = new Set<string>();
    const done = new Set<string>();
    const visit = (name: string, path: string[]): void => {
      if (done.has(name)) return;
      if (visiting.has(name)) {
        throw new Error(`Cycle: ${[...path, name].join(" -> ")}`);
      }
      visiting.add(name);
      for (const dep of workspaces[name]?.dependsOn ?? []) {
        visit(dep, [...path, name]);
      }
      visiting.delete(name);
      done.add(name);
    };
    for (const name of names) visit(name, []);
  });

  it("keep browser-safe workspaces off Node-only ones", () => {
    for (const [name, { dependsOn, noNode }] of Object.entries(workspaces)) {
      if (!noNode) continue;
      for (const dep of dependsOn) {
        expect(workspaces[dep]?.noNode, `${name} -> ${dep}`).toBe(true);
      }
    }
  });

  it("keep contracts free of other workspaces (ADR 0002)", () => {
    expect(workspaces["@env-guard/contracts"]?.dependsOn).toEqual([]);
  });
});
