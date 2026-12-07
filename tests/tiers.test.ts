import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { readCapabilityRows } from "../src/capability-map.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

// The v0.11 extended tier: installed, explicit-only, unchanged in capability.
const EXTENDED = [
  "architect", "arena", "interrogate", "swarm", "wayfinder", "grill-with-docs", "prototype",
  "to-spec", "to-tickets", "create-formal-verification-skill", "maintain-formal-verification-skill",
  "refresh-model-routing", "decision-log", "catch-up", "handoff", "reflect", "architecture-survey",
  "maintain-project", "clear-comments",
];

test("every capability row has a tier and the extended set is the recorded one", () => {
  const rows = readCapabilityRows(root);
  for (const row of rows) assert.ok(["core", "extended"].includes(row.tier), `${row.capability}: tier "${row.tier}"`);
  const extended = rows.filter((row) => row.tier === "extended").map((row) => row.owner).sort();
  assert.deepEqual(extended, [...EXTENDED].sort());
});

test("the release policy records the promotion and demotion rule", () => {
  const policy = readFileSync(join(root, "evals/release-policy.yaml"), "utf8");
  assert.match(policy, /demote_to_extended:/);
  assert.match(policy, /promote_to_core:/);
});

test("develop's neighbor block leaves extended skills to the branches that name them", () => {
  const text = readFileSync(join(root, "skills/develop/SKILL.md"), "utf8");
  const neighbors = text.slice(text.lastIndexOf("## Neighbors"));
  const escalate = /^Escalate to:.*$/m.exec(neighbors)?.[0] ?? "";
  for (const name of EXTENDED) assert.ok(!escalate.includes(name), `${name} listed in develop's Escalate to`);
});
