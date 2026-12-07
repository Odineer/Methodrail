import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { checkCapabilityInventory } from "../src/capability-inventory.js";
import { readCapabilityRows } from "../src/capability-map.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

test("every pre-v0.11 capability keeps an owner and a reachable procedure", () => {
  assert.deepEqual(checkCapabilityInventory(root), []);
});

test("the capability map parses to the recorded number of rows or more", () => {
  assert.ok(readCapabilityRows(root).length >= 40);
});

test("a dropped row, owner change, or lost anchor is reported", () => {
  const dir = mkdtempSync(join(tmpdir(), "methodrail-inventory-"));
  try {
    cpSync(join(root, "skills"), join(dir, "skills"), { recursive: true });
    mkdirSync(join(dir, "evals"));
    cpSync(join(root, "evals", "capability-inventory.yaml"), join(dir, "evals", "capability-inventory.yaml"));
    mkdirSync(join(dir, "references"));
    const map = readFileSync(join(root, "references", "capability-map.md"), "utf8")
      .split("\n")
      .filter((line) => !line.startsWith("| Human catch-up |"))
      .join("\n")
      .replace("| `how` | pstack |", "| `why` | pstack |");
    writeFileSync(join(dir, "references", "capability-map.md"), map);
    const skill = join(dir, "skills", "verify-change", "SKILL.md");
    writeFileSync(skill, readFileSync(skill, "utf8").replace(/^## The iron law/m, "## Renamed"));
    const problems = checkCapabilityInventory(dir).join("\n");
    assert.match(problems, /Human catch-up/);
    assert.match(problems, /Current codebase understanding.*owned by why, expected how/);
    assert.match(problems, /anchor "The iron law"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
