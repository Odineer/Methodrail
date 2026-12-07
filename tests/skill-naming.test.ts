import assert from "node:assert/strict";
import test from "node:test";
import {
  descriptionIntentIssue,
  descriptionLengthIssue,
  firstMentionIssues,
  nameIssues,
  reservedOnNamespacedHosts,
  retiredNameIssues,
} from "../src/skill-naming.js";
import { RETIRED_SKILLS } from "../src/retired-skills.js";
import { unlinkSkillMentions } from "../src/skill-text.js";
import { HOST_RESERVED_SKILL_NAMES } from "../src/validate.js";

test("the methodrail- prefix needs a recorded reason and names stay short", () => {
  assert.deepEqual(nameIssues("methodrail-init"), []);
  assert.deepEqual(nameIssues("methodrail-review"), []);
  assert.match(nameIssues("methodrail-lint")[0] ?? "", /prefix/);
  assert.match(nameIssues("a-very-long-skill-name")[0] ?? "", /longer than 20/);
  assert.deepEqual(nameIssues("create-verification-skill"), []);
});

test("a model-invocable description leads with its intent word and stays short", () => {
  assert.equal(descriptionIntentIssue("debug", "Debug broken code. Build a loop."), null);
  assert.equal(descriptionIntentIssue("tdd", "TDD: test-driven development with a red-green loop."), null);
  assert.equal(descriptionIntentIssue("verify-change", "Verify a change before claiming it is done."), null);
  assert.match(descriptionIntentIssue("debug", "Diagnose and fix broken code.") ?? "", /intent word/);
  assert.equal(descriptionLengthIssue("x".repeat(300)), null);
  assert.match(descriptionLengthIssue("x".repeat(301)) ?? "", /at most 300/);
});

test("the first prose mention of another skill must be a relative link", () => {
  const names = ["how", "swarm", "debug"];
  assert.deepEqual(firstMentionIssues("develop", "Use [how](../how/SKILL.md) first, then `how` again.", names), []);
  assert.deepEqual(
    firstMentionIssues("develop", "Use `swarm` when slices are independent. See [swarm](../swarm/SKILL.md).", names),
    ['First mention of skill "swarm" must be a relative link: [swarm](../swarm/SKILL.md)'],
  );
  assert.equal(firstMentionIssues("develop", "Run `/debug` first.", names).length, 1);
  assert.deepEqual(firstMentionIssues("develop", "Run [/debug](../debug/SKILL.md) first.", names), []);
});

test("fenced blocks, headings, and the skill's own name are not first mentions", () => {
  const body = "# Use `swarm`\n\n```text\nEscalate to: swarm, `how`\n```\n\nNo skills here. `develop` is this skill.";
  assert.deepEqual(firstMentionIssues("develop", body, ["swarm", "how", "develop"]), []);
});

test("unlinking restores the plain-name form that contract checks match", () => {
  assert.equal(unlinkSkillMentions("Run [how](../how/SKILL.md) and [/debug](../debug/SKILL.md)."), "Run `how` and `/debug`.");
  const anchored = "See [swarm's procedure](../swarm/SKILL.md#implementation-slices).";
  assert.equal(unlinkSkillMentions(anchored), anchored);
});

test("host first-party names: unnamespaced hosts reject, namespaced hosts need docs", () => {
  assert.equal(HOST_RESERVED_SKILL_NAMES.has("review"), true);
  assert.equal(HOST_RESERVED_SKILL_NAMES.has("simplify"), false);
  assert.ok(reservedOnNamespacedHosts().some(({ host, name }) => host === "claude-code" && name === "simplify"));
});

test("a retired skill name in skill text is flagged, a file name or English word is not", () => {
  const flagged = (text: string) => retiredNameIssues(text, RETIRED_SKILLS).length;
  assert.equal(flagged("Fresh diff reviews go to code-review."), 1);
  assert.equal(flagged("Run `/diagnosing-bugs` first."), 1);
  assert.equal(flagged("See [investigate](../investigate/SKILL.md)."), 1);
  assert.equal(flagged("Use `performance` for this."), 1);
  assert.equal(flagged("Fresh diff reviews go to methodrail-review."), 0);
  assert.equal(flagged("Read [runtime-forensics.md](references/runtime-forensics.md)."), 0);
  assert.equal(flagged("Investigate the performance regression."), 0);
});
