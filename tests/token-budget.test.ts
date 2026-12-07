import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { BUDGET_FILE, checkBudget, measureBudget, writeBudget } from "../src/token-budget.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

test("the repository is within its recorded token ceilings", () => {
  assert.deepEqual(checkBudget(root), []);
});

test("measure reports the always-loaded layer and per-skill sizes", () => {
  const budget = measureBudget(root);
  assert.ok(budget.invariant > 0);
  assert.equal(budget.always_loaded_total, budget.invariant + budget.skill_listing);
  assert.ok(budget.skills["verify-change"]!.body > 0);
});

function scratch() {
  const dir = mkdtempSync(join(tmpdir(), "methodrail-budget-"));
  cpSync(join(root, "skills", "how"), join(dir, "skills", "how"), { recursive: true });
  cpSync(join(root, "references", "methodrail-family-invariant.md"), join(dir, "references", "methodrail-family-invariant.md"));
  cpSync(join(root, "evals", "token-budget.json"), join(dir, BUDGET_FILE));
  return dir;
}

test("growth over a ceiling fails and a ceiling above baseline needs a reason", () => {
  const dir = scratch();
  try {
    const file = JSON.parse(readFileSync(join(dir, BUDGET_FILE), "utf8"));
    file.baseline.skills = { how: { ...file.baseline.skills.how } };
    file.ceilings.skills = { how: { ...file.baseline.skills.how } };
    file.baseline.always_loaded_total = file.ceilings.always_loaded_total = 0;
    writeFileSync(join(dir, BUDGET_FILE), JSON.stringify(file));
    writeBudget(dir, "init");
    const skill = join(dir, "skills", "how", "SKILL.md");
    writeFileSync(skill, `${readFileSync(skill, "utf8")}\n${"padding ".repeat(400)}\n`);
    assert.match(checkBudget(dir).join("\n"), /skills\.how\.body is \d+ tokens, over its ceiling/);
    const grown = JSON.parse(readFileSync(join(dir, BUDGET_FILE), "utf8"));
    grown.ceilings.skills.how.body += 1000;
    writeFileSync(join(dir, BUDGET_FILE), JSON.stringify(grown));
    assert.match(checkBudget(dir).join("\n"), /exceeds its baseline .* without a reason/);
    grown.raises["skills.how.body"] = "test";
    writeFileSync(join(dir, BUDGET_FILE), JSON.stringify(grown));
    assert.deepEqual(checkBudget(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("lowering only lowers ceilings", () => {
  const dir = scratch();
  try {
    writeBudget(dir, "init");
    const skill = join(dir, "skills", "how", "SKILL.md");
    const original = readFileSync(skill, "utf8");
    writeFileSync(skill, original.slice(0, Math.floor(original.length * 0.8)));
    writeBudget(dir, "lower");
    const lowered = JSON.parse(readFileSync(join(dir, BUDGET_FILE), "utf8"));
    assert.ok(lowered.ceilings.skills.how.body < lowered.baseline.skills.how.body);
    writeFileSync(skill, original);
    writeBudget(dir, "lower");
    const again = JSON.parse(readFileSync(join(dir, BUDGET_FILE), "utf8"));
    assert.equal(again.ceilings.skills.how.body, lowered.ceilings.skills.how.body);
    assert.match(checkBudget(dir).join("\n"), /over its ceiling/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
