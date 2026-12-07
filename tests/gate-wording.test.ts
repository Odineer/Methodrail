import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

// The non-weakening contract: wording may change, what each gate requires may not.

test("verify-change keeps the iron law, the gate function, and the claim table", () => {
  const text = read("skills/verify-change/SKILL.md");
  assert.match(text, /NO COMPLETION CLAIM WITHOUT FRESH RELEVANT EVIDENCE/);
  for (const step of ["IDENTIFY", "RUN", "READ", "VERIFY", "ONLY THEN"]) assert.match(text, new RegExp(`\\*\\*${step}:\\*\\*`));
  assert.match(text, /\*\*Stopping rule\.\*\*[^\n]*after the last relevant edit/);
  assert.match(text, /Re-run only after a relevant change or a failure/);
  assert.match(text, /every failure/);
  assert.match(text, /full output of each failing test/);
  assert.match(text, /Distinguish \*\*passed\*\* verification from \*\*merely executed\*\*/);
  assert.match(text, /Agent completed \| VCS diff shows changes \| Agent reports "success"/);
  assert.match(text, /Reuse does not weaken the gate/);
  assert.doesNotMatch(text, /\blying\b|No exceptions|\bTired\b/);
});

test("diagnosing-bugs keeps the red-capable loop rule", () => {
  const text = read("skills/diagnosing-bugs/SKILL.md");
  assert.match(text, /NO FIXES WITHOUT A RED-CAPABLE LOOP AND A FALSIFIABLE ROOT-CAUSE CLAIM/);
  assert.match(text, /After three unsuccessful fixes/);
});

test("tdd keeps red before green and states the broad suite once", () => {
  const text = read("skills/tdd/SKILL.md");
  assert.match(text, /\*\*Red before green\.\*\*/);
  assert.match(text, /Run the project's broader suite once, before the slice is claimed done/);
  assert.match(text, /already passed in this turn on unchanged state/);
});

test("methodrail-review keeps three axes and the weakened-test check; one local pass is the default", () => {
  const text = read("skills/methodrail-review/SKILL.md");
  for (const axis of ["Standards", "Spec", "Maintainability"]) assert.match(text, new RegExp(`\\*\\*${axis}\\*\\*`));
  assert.match(text, /one local pass over the three axes is the default review/);
  assert.match(text, /rigor\]\(\.\.\/\.\.\/references\/rigor\.md\) 3 or higher/);
  assert.match(text, /Reject unjustified weakening of a still-valid expectation/);
  const develop = read("skills/develop/SKILL.md");
  assert.match(develop, /run `methodrail-review` on the task-owned delta before completion/);
  assert.match(develop, /rigor\]\(\.\.\/\.\.\/references\/rigor\.md\) 3 or higher/);
});

test("why keeps the cheap path as the default and the fan-out discipline inside it", () => {
  const text = read("skills/why/SKILL.md");
  assert.match(text, /## Step 3\. Search evidence categories \(fan-out\)/);
  assert.match(text, /Fan out the remaining categories only when/);
  assert.match(text, /or the user asks for a full search/);
  assert.match(text, /Null results are first-class evidence inside the fan-out/);
  assert.match(text, /Never infer intent from current code alone/);
});
