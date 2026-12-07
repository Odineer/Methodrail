import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

// Branches moved out of a skill body must stay reachable: the body links the
// reference at the step that needs it, and the reference keeps the procedure.
const BRANCHES = [
  {
    skill: "how",
    reference: "skills/how/references/critique-mode.md",
    link: "references/critique-mode.md",
    owns: [/Explain first/, /Independent critique/, /Lead judgment/, /\*\*Dismissed\.\*\*/, /critic-prompt\.md/, /critique-rubric\.md/],
  },
  {
    skill: "methodrail-review",
    reference: "skills/methodrail-review/references/parallel-review.md",
    link: "references/parallel-review.md",
    owns: [/swarm/, /same captured diff/, /Reconcile findings into the three axes/],
  },
  {
    skill: "methodrail-review",
    reference: "skills/methodrail-review/references/smell-baseline.md",
    link: "references/smell-baseline.md",
    owns: [/Mysterious Name/, /The repo overrides/],
  },
  {
    skill: "methodrail-review",
    reference: "skills/methodrail-review/references/test-change-rules.md",
    link: "references/test-change-rules.md",
    owns: [/defective oracle/, /unjustified weakening/, /Green tests do not close a requirement/],
  },
] as const;

for (const branch of BRANCHES) {
  test(`${branch.skill} reaches ${branch.reference} from its body`, () => {
    assert.ok(existsSync(join(root, branch.reference)), `${branch.reference} exists`);
    assert.ok(read(`skills/${branch.skill}/SKILL.md`).includes(`(${branch.link})`), `${branch.skill} links ${branch.link}`);
    const text = read(branch.reference);
    for (const pattern of branch.owns) assert.match(text, pattern, branch.reference);
  });
}

test("the methodrail-review body keeps the weakened-test gate and the three axes", () => {
  const body = read("skills/methodrail-review/SKILL.md");
  assert.match(body, /Reject unjustified weakening of a still-valid expectation/);
  for (const axis of ["Standards", "Spec", "Maintainability"]) assert.match(body, new RegExp(`\\*\\*${axis}\\*\\*`));
  assert.match(body, /\*\*union\*\*/);
});

test("every model-role mention resolves through the shared composition section", () => {
  assert.match(read("references/skill-composition.md"), /^## Model roles$/m);
  const holders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name !== "evals") walk(rel);
      } else if (entry.name.endsWith(".md") && entry.name !== "UPSTREAM.md") {
        const text = read(rel);
        if (/\bBind the `|\brole \(\[model roles\]|\(\[model roles\]/.test(text)) holders.push(rel);
      }
    }
  };
  walk("skills");
  assert.ok(holders.length >= 8, holders.join(", "));
  for (const rel of holders) {
    assert.match(read(rel), /references\/skill-composition\.md#model-roles/, rel);
    assert.doesNotMatch(read(rel), /selection procedure, including a rejected slug/, rel);
  }
});
