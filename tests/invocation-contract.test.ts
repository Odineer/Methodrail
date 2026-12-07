import assert from "node:assert/strict";
import { unlinkSkillMentions } from "../src/skill-text.js";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { EXPLICIT_SKILLS, HOST_RESERVED_SKILL_NAMES, SUGGEST_ONLY_SKILLS, WORKFLOW_SKILLS } from "../src/validate.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

test("SKILL-MECHANICS distinguishes host discovery from parent composition", () => {
  const source = readFileSync(join(root, "skills/writing-for-agents/SKILL-MECHANICS.md"), "utf8");
  assert.match(source, /host discovery/i);
  assert.match(source, /workflow-callable/);
  assert.match(source, /[Ss]uggest-only/);
  assert.match(source, /`interrogate` is suggest-only/);
  assert.doesNotMatch(source, /only the human typing its name can invoke it/);
  assert.doesNotMatch(source, /It must not auto-fire them/);
  for (const name of WORKFLOW_SKILLS) {
    assert.match(source, new RegExp(`\`${name}\``));
  }
});

test("review workflow avoids Cursor's reserved first-party skill name", () => {
  // Observed on Cursor: ~/.cursor/skills-cursor/review asks Bugbot vs Security, shadowing a plugin `review`.
  assert.ok(existsSync(join(root, "skills/methodrail-review/SKILL.md")));
  for (const name of readdirSync(join(root, "skills"))) {
    assert.equal(HOST_RESERVED_SKILL_NAMES.has(name), false, name);
  }
});

test("workflow and suggest-only skills stay explicit", () => {
  for (const name of [...WORKFLOW_SKILLS, ...SUGGEST_ONLY_SKILLS]) {
    assert.equal(EXPLICIT_SKILLS.has(name), true, name);
    const skill = unlinkSkillMentions(readFileSync(join(root, "skills", name, "SKILL.md"), "utf8"));
    assert.match(skill, /^disable-model-invocation:\s*true\s*$/m);
  }
});

test("parent skills name interrogate and wait instead of loading it", () => {
  const parents = ["architect", "develop", "methodrail-review"];
  for (const name of parents) {
    const source = unlinkSkillMentions(readFileSync(join(root, "skills", name, "SKILL.md"), "utf8"));
    assert.match(source, /[Nn]ame `interrogate`/, name);
    assert.doesNotMatch(source, /run `interrogate`/, name);
    assert.doesNotMatch(source, /(?<![Nn]ever |[Dd]o not )(?:invoke|load) `interrogate`/, name);
  }
});

test("model roles stay logical and skill bodies omit fixed release defaults", () => {
  const host = readFileSync(join(root, "references/host-capabilities.md"), "utf8");
  const routing = readFileSync(join(root, "references/model-routing.md"), "utf8");
  const roles = [
    "`arena runners`",
    "`arena cross-judge`",
    "`architect runners`",
    "`how explorer`",
    "`how explainer`",
    "`why investigators`",
    "`why synthesizer`",
    "`interrogate reviewers`",
    "`reflect judgment`",
    "`reflect divergent`",
    "`reflect synthesizer`",
    "`reflect tooling`",
    "`swarm workers`",
    "`hillclimb`",
    "`perf-issue`",
  ];
  for (const role of roles) assert.match(host, new RegExp(role.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(host, /pstack-models\.mdc/);
  assert.match(host, /does not require it/);
  assert.match(host, /`auto`, `inherit`, and an omitted `model` argument are different/);
  assert.doesNotMatch(host, /closest slug/);
  assert.doesNotMatch(host, /claude-opus-5-5-max|gpt-5\.6-sol-max|grok-4\.7-xhigh-fast/);
  assert.match(routing, /`auto` is native parent routing/);
  assert.match(routing, /`inherit` follows the parent/);
  assert.match(routing, /Omitting `model` follows that tool's documented default/);
  assert.match(routing, /prevalidated fallback once/);

  const forbidden = ["claude-opus-5-5-max", "gpt-5.6-sol-max", "grok-4.7-xhigh-fast", "pstack-models.mdc"];
  for (const name of readdirSync(join(root, "skills"))) {
    const skillPath = join(root, "skills", name, "SKILL.md");
    let body: string;
    try {
      body = readFileSync(skillPath, "utf8");
    } catch {
      continue;
    }
    for (const slug of forbidden) {
      assert.equal(body.includes(slug), false, `${name}/SKILL.md contains ${slug}`);
    }
  }
});

test("swarm partitions slices and arena competes on one artifact", () => {
  const swarm = unlinkSkillMentions(readFileSync(join(root, "skills/swarm/SKILL.md"), "utf8"));
  const arena = unlinkSkillMentions(readFileSync(join(root, "skills/arena/SKILL.md"), "utf8"));
  assert.match(swarm, /independent slices/);
  assert.match(swarm, /compete on the same artifact; that is arena/);
  assert.doesNotMatch(swarm, /race the same brief|best-of|identical briefs/);
  assert.match(arena, /same(?: task| work)/i);
  assert.match(arena, /partition different independent slices/);
});

test("writing workflows compose swarm through per-slice review before integration", () => {
  for (const name of ["develop", "simplify", "maintain-project", "review-feedback"]) {
    const skill = unlinkSkillMentions(readFileSync(join(root, "skills", name, "SKILL.md"), "utf8"));
    assert.match(skill, /\.\.\/swarm\/SKILL\.md#implementation-slices/, name);
  }
  const swarm = unlinkSkillMentions(readFileSync(join(root, "skills/swarm/SKILL.md"), "utf8"));
  const implementation = swarm.split("## Implementation slices")[1]?.split("## Neighbors")[0] ?? "";
  assert.match(implementation, /As each worker finishes[\s\S]+methodrail-review[\s\S]+before integrating/);
  assert.match(implementation, /verification on the integrated state/);
});

test("methodrail-review uses swarm for read-only review assignments", () => {
  const skill = unlinkSkillMentions(readFileSync(join(root, "skills/methodrail-review/SKILL.md"), "utf8"));
  const parallel = readFileSync(join(root, "skills/methodrail-review/references/parallel-review.md"), "utf8");
  assert.match(skill, /two or more read-only review assignments[^\n]*\[parallel review\]\(references\/parallel-review\.md\)/);
  assert.match(parallel, /\.\.\/\.\.\/swarm\/SKILL\.md\) when two or more read-only review assignments/);
  assert.match(parallel, /same captured diff and \[review packet\]/);
});

test("research returns findings in chat and does not write knowledge by default", () => {
  const research = unlinkSkillMentions(readFileSync(join(root, "skills/research/SKILL.md"), "utf8"));
  const investigate = readFileSync(join(root, "references/investigation.md"), "utf8");
  assert.match(research, /Return the cited findings in this conversation/);
  assert.match(research, /only when the user asks/);
  assert.doesNotMatch(research, /Write the findings to a single Markdown file/);
  assert.match(research, /Do not promote them to standing rules/);
  assert.match(research, /Even then, do not write `\.methodrail\/knowledge\/`/);
  assert.match(investigate, /`research` findings stay in chat unless the user asks to persist them/);
});

test("methodrail-review WIP includes staged, unstaged, and untracked work", () => {
  const source = unlinkSkillMentions(readFileSync(join(root, "skills/methodrail-review/SKILL.md"), "utf8"));
  const review = unlinkSkillMentions(readFileSync(join(root, "skills/methodrail-review/SKILL.md"), "utf8"));
  assert.match(source, /git diff --cached/);
  assert.match(source, /git ls-files --others --exclude-standard/);
  assert.match(source, /never includes the working tree/);
  assert.match(source, /An empty committed range is not an empty review/);
  assert.match(review, /staged, unstaged, and untracked/);
});

test("durable knowledge writes go through reflect or existing decision records", () => {
  const domain = unlinkSkillMentions(readFileSync(join(root, "skills/domain-modeling/SKILL.md"), "utf8"));
  const toSpec = unlinkSkillMentions(readFileSync(join(root, "skills/to-spec/SKILL.md"), "utf8"));
  const init = unlinkSkillMentions(readFileSync(join(root, "skills/methodrail-init/SKILL.md"), "utf8"));
  const optional = readFileSync(
    join(root, "skills/methodrail-init/references/optional-artifacts.md"),
    "utf8",
  );
  const lifecycle = readFileSync(join(root, "references/knowledge/lifecycle.md"), "utf8");
  assert.match(domain, /Do not create a new untyped file under `\.methodrail\/knowledge\/`/);
  assert.match(toSpec, /Do not write `\.methodrail\/knowledge\/`/);
  assert.doesNotMatch(toSpec, /`docs\/`, `specs\/`, `\.scratch\/`, or `\.methodrail\/knowledge\/`/);
  assert.match(init, /Do not create files under `\.methodrail\/knowledge\/` during init/);
  assert.match(optional, /Do not create files under `\.methodrail\/knowledge\/` during init/);
  assert.doesNotMatch(optional, /Create those only when useful/);
  assert.match(lifecycle, /New untyped writes are not/);
});

test("blast-radius stays read-only under review and investigate", () => {
  const blast = unlinkSkillMentions(readFileSync(join(root, "skills/blast-radius/SKILL.md"), "utf8"));
  const review = unlinkSkillMentions(readFileSync(join(root, "skills/methodrail-review/SKILL.md"), "utf8"));
  const investigate = readFileSync(join(root, "references/investigation.md"), "utf8");
  assert.match(blast, /\*\*Read-only parent\*\*/);
  assert.match(blast, /temp file outside the repository/);
  assert.match(blast, /Do not add tests, scripts, or product files/);
  assert.doesNotMatch(blast, /Prove the one fact\. Write a script or test that runs the real code/);
  assert.match(review, /Keep it read-only: existing checks or temp probes/);
  assert.match(investigate, /`blast-radius` uses existing checks or temp probes/);
});

test("measure does not send every function hop to architect", () => {
  const performance = unlinkSkillMentions(readFileSync(join(root, "skills/measure/SKILL.md"), "utf8"));
  const architect = unlinkSkillMentions(readFileSync(join(root, "skills/architect/SKILL.md"), "utf8"));
  assert.match(performance, /Crossing a function is not enough/);
  assert.doesNotMatch(performance, /If it crosses a function boundary, `architect` first/);
  assert.match(architect, /Crossing a function boundary is not by itself a reason/);
});

test("init and create-verification-skill do not repair product code", () => {
  const init = unlinkSkillMentions(readFileSync(join(root, "skills/methodrail-init/SKILL.md"), "utf8"));
  const create = unlinkSkillMentions(readFileSync(join(root, "skills/create-verification-skill/SKILL.md"), "utf8"));
  assert.match(init, /Do not repair product code during init/);
  assert.match(create, /Do not repair product code from this skill/);
  assert.doesNotMatch(create, /fix that first \(or report it precisely\)/);
});

test("why and research have a cheap path for narrow questions", () => {
  const why = unlinkSkillMentions(readFileSync(join(root, "skills/why/SKILL.md"), "utf8"));
  const research = unlinkSkillMentions(readFileSync(join(root, "skills/research/SKILL.md"), "utf8"));
  assert.match(why, /## Cheap path/);
  assert.match(why, /Fan out the remaining categories only when that search is insufficient/);
  assert.match(research, /If the question is narrow and one primary source is obvious/);
  assert.match(research, /spin one up only when several sources compete/);
});

test("handoff is a travel document, not durable project knowledge", () => {
  const handoff = unlinkSkillMentions(readFileSync(join(root, "skills/handoff/SKILL.md"), "utf8"));
  const context = readFileSync(join(root, "references/context-management.md"), "utf8");
  assert.match(handoff, /travel document for the next agent, not durable project knowledge/);
  assert.match(context, /not a durable project record/);
  assert.doesNotMatch(context, /Use explicit durable state when work moves/);
});

test("maintain-project stays explicit and off ordinary tiny work", () => {
  assert.equal(EXPLICIT_SKILLS.has("maintain-project"), true);
  assert.equal(WORKFLOW_SKILLS.includes("maintain-project"), true);
  const skill = unlinkSkillMentions(readFileSync(join(root, "skills/maintain-project/SKILL.md"), "utf8"));
  assert.match(skill, /^disable-model-invocation:\s*true\s*$/m);
  assert.match(skill, /Read-only audit and ranked report/);
  const negative = readFileSync(join(root, "skills/maintain-project/evals/routing-negative.yaml"), "utf8");
  assert.match(negative, /forbidden: \[maintain-project\]/);
  for (const relativePath of [
    "evals/complexity/button-text.yaml",
    "evals/complexity/tiny-edit-no-model-research.yaml",
    "evals/complexity/local-edit-no-survey.yaml",
    "evals/complexity/maintain-project-overtrigger.yaml",
  ]) {
    assert.match(readFileSync(join(root, relativePath), "utf8"), /maintain-project/);
  }
});

test("session catch-up and formal checks stay explicit and off the cheap path", () => {
  for (const name of ["catch-up", "create-formal-verification-skill", "maintain-formal-verification-skill"]) {
    assert.equal(EXPLICIT_SKILLS.has(name), true, name);
    assert.equal((WORKFLOW_SKILLS as readonly string[]).includes(name), false, name);
    const skill = unlinkSkillMentions(readFileSync(join(root, "skills", name, "SKILL.md"), "utf8"));
    assert.match(skill, /^disable-model-invocation:\s*true\s*$/m);
    assert.doesNotMatch(skill, /statechart|\/bro\b/);
  }
  const develop = unlinkSkillMentions(readFileSync(join(root, "skills/develop/SKILL.md"), "utf8"));
  const verify = unlinkSkillMentions(readFileSync(join(root, "skills/verify-change/SKILL.md"), "utf8"));
  const catchUp = unlinkSkillMentions(readFileSync(join(root, "skills/catch-up/SKILL.md"), "utf8"));
  assert.match(develop, /expressly names a formal check or proof target/);
  assert.match(develop, /does not invoke `methodrail-review`, `create-verification-skill`, `create-formal-verification-skill`/);
  assert.match(verify, /Do not invoke `create-formal-verification-skill`/);
  assert.match(catchUp, /Do not start tests/);
});

test("knowledge reuse refuses retired notes and does not pick a dispute winner", () => {
  const reuse = readFileSync(join(root, "references/knowledge/reuse.md"), "utf8");
  const reflect = unlinkSkillMentions(readFileSync(join(root, "skills/reflect/SKILL.md"), "utf8"));
  const init = unlinkSkillMentions(readFileSync(join(root, "skills/methodrail-init/SKILL.md"), "utf8"));
  assert.match(reuse, /Refuse retired knowledge/);
  assert.match(reuse, /without selecting a winner/);
  assert.match(reuse, /Apply an eligible scoped note only inside its applicable paths/);
  assert.match(reflect, /A reciprocal dispute may update both notes/);
  assert.match(init, /disputed, retired, unbounded, and broken-pointer notes/);
});
