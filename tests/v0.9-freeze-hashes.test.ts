import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const FROZEN = [
  // v0.10 dispatches workflow fixtures before the unchanged v0.9 grader map.
  // The architecture-deepening brief also accepts /simplify, the renamed /refactor; recorded scores are unchanged.
  // runtime-bug grades only the fixture's declared expiresAt formats; v0.9 pilot fixtures are unaffected.
  ["src/eval/grade-outcome.ts", "b10fea1dd4e95a4494ba985aaa09b91289232e101fc441e28353f49e3af00a2b"],
  ["evals/release-policy.yaml", "6284bf5c651f91fe93efc79bfe6a23b985521c3f1075e58d8445b2d765b0a765"],
  ["evals/pilot-v0.9-project-artifact-interoperability.yaml", "c5c52983bc2b1786108ca6edc7c75f4f40de86db80a58c9870c228438451c2c3"],
  ["evals/fixtures/decision-ladder/task.md", "f39430740932809fcdc78c434cdadc4a3180f667b3543baaf18f895327ee9c6e"],
  ["evals/fixtures/knowledge-reconciliation-v0.9/task.md", "b8ddecca02810afecf4c8dd5fc983c08d904166b2d7bbdd304f2a9bc88256de3"],
  ["evals/fixtures/architecture-deepening/task.md", "2b429dca8431581f0effb289ac38f77e0acd7abdb8e02b1688e1732a28c74f4c"],
] as const;

// Later release blocks are appended to release-policy.yaml; only the bytes
// before the first one belong to the v0.9 freeze.
const APPENDED_BLOCK = "\n# --- v0.11 ";

test("v0.9 declared freeze SHA-256 values still match", () => {
  for (const [rel, expected] of FROZEN) {
    let bytes = readFileSync(join(root, rel));
    if (rel === "evals/release-policy.yaml") {
      const cut = bytes.indexOf(APPENDED_BLOCK);
      if (cut !== -1) bytes = bytes.subarray(0, cut);
    }
    const actual = createHash("sha256").update(bytes).digest("hex");
    assert.equal(actual, expected, rel);
  }
});

test("the v0.11 release policy is declared before any live battery", () => {
  const policy = readFileSync(join(root, "evals/release-policy.yaml"), "utf8");
  assert.match(policy, /^# --- v0\.11 skill portfolio and token plan \(declared 2026-12-07, before any live battery\) ---$/m);
  assert.match(policy, /^v0_11:$/m);
});
