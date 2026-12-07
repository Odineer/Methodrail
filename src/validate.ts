import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";
import { REQUIRED_COMPOSITION_FIXTURES } from "./eval/load.js";
import { hostProjections, readCanonicalInvariant } from "./family-invariant.js";
import { EXPLICIT_SKILLS, SUGGEST_ONLY_SKILLS } from "./skill-invocation.js";
import {
  RESERVED_ON_UNNAMESPACED_HOSTS,
  descriptionIntentIssue,
  descriptionLengthIssue,
  firstMentionIssues,
  nameIssues,
  reservedOnNamespacedHosts,
  retiredNameIssues,
} from "./skill-naming.js";
import { RETIRED_SKILLS } from "./retired-skills.js";
import { walkFiles } from "./fs-walk.js";
import { evaluateRepositoryKnowledge } from "./knowledge/report.js";
import { evaluateProjectMd, evaluateProjectMdFile } from "./project-md.js";
import { BUDGET_FILE, checkBudget } from "./token-budget.js";

export { EXPLICIT_SKILLS, SUGGEST_ONLY_SKILLS };

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  issues: ValidationIssue[];
}

const SKILL_FILE = "SKILL.md";
const LEGACY_SKILL_FILE = "skill.yaml";
const MAX_SKILL_LINES = 500;
const MAX_GLOBAL_RULE_LINES = 40;
const REQUIRED_SKILLS = new Set([
  "methodrail-init",
  "develop",
  "debug",
  "simplify",
  "methodrail-review",
  "how",
  "observe",
  "why",
  "research",
  "domain-modeling",
  "grill-with-docs",
  "wayfinder",
  "prototype",
  "architect",
  "codebase-design",
  "architecture-survey",
  "tdd",
  "verify-change",
  "blast-radius",
  "methodrail-review",
  "review-feedback",
  "interrogate",
  "arena",
  "swarm",
  "to-spec",
  "to-tickets",
  "measure",
  "create-verification-skill",
  "maintain-verification-skill",
  "create-formal-verification-skill",
  "maintain-formal-verification-skill",
  "catch-up",
  "decision-log",
  "reflect",
  "writing-for-agents",
  "handoff",
  "refresh-model-routing",
  "maintain-project",
  "clear-comments",
]);
export const WORKFLOW_SKILLS = [
  "methodrail-init",
  "develop",
  "simplify",
  "maintain-project",
] as const;

// Cursor ships a first-party skill named `review` (its Bugbot/Security
// dispatcher); a shipped skill with that name is shadowed there and
// unreachable via `/review`, so the review workflow is `methodrail-review`.
export const HOST_RESERVED_SKILL_NAMES: ReadonlySet<string> = RESERVED_ON_UNNAMESPACED_HOSTS;

const REQUIRED_REFERENCES = [
  "references/rigor.md",
  "references/decision-frontier.md",
  "references/context-management.md",
  "references/agent-friendly-codebase.md",
  "references/structural-enforcement.md",
  "references/knowledge.md",
  "references/knowledge/model.md",
  "references/knowledge/lifecycle.md",
  "references/knowledge/freshness.md",
  "references/knowledge/provenance.md",
  "references/knowledge/note-contract.md",
  "references/knowledge/reuse.md",
  "references/evidence.md",
  "references/protocols/task-packet.md",
  "references/protocols/review-packet.md",
  "references/protocols/evidence-record.md",
  "references/protocols/observation-record.md",
  "references/protocols/decision-record.md",
  "references/project-harness.md",
  "references/principles.md",
  "references/simplicity.md",
  "references/capability-map.md",
  "references/upstream-skill-matrix.md",
  "references/host-capabilities.md",
  "references/model-routing.md",
  "references/methodrail-skill-substrate.md",
  "references/context-economics.md",
  "references/skill-composition.md",
  "references/verification-lifecycle.md",
  "references/formal-verification.md",
  "references/methodrail-family-invariant.md",
];
const REQUIRED_BEHAVIORAL_SKILLS = [
  "verify-change",
  "observe",
  "debug",
  "how",
  "why",
  "develop",
  "simplify",
  "domain-modeling",
  "tdd",
  "methodrail-review",
  "review-feedback",
  "wayfinder",
  "architect",
  "interrogate",
  "create-verification-skill",
  "create-formal-verification-skill",
  "maintain-formal-verification-skill",
  "catch-up",
  "writing-for-agents",
  "handoff",
  "methodrail-init",
  "refresh-model-routing",
  "maintain-project",
  "clear-comments",
];
const REQUIRED_EVAL_KINDS = [
  "routing",
  "behavioral",
  "pressure",
  "complexity",
  "composition",
  "fidelity",
] as const;
const VALID_FIDELITY = new Set([
  "upstream-preserved",
  "upstream-preserved-with-extensions",
  "methodrail-composed",
  "concept-derived",
]);
const MAX_GLOBAL_RULE_CHARS = 1800;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// The repository tracks no symlinks. A symlink is a local projection, such as
// Codex's .agents/skills, and its links resolve from the wrong directory.
function walk(root: string, predicate: (path: string) => boolean): string[] {
  return walkFiles(root, predicate, { followSymlinks: false });
}

function issue(path: string, message: string): ValidationIssue {
  return { path, message };
}

function lineCount(source: string): number {
  return source.length === 0 ? 0 : source.split(/\r?\n/).length;
}

function frontmatter(source: string): Record<string, unknown> | undefined {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!match?.[1]) return undefined;
  const parsed: unknown = parse(match[1]);
  return isRecord(parsed) ? parsed : undefined;
}

function validateMarkdownLinks(path: string, source: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const links = source.matchAll(/(?<!!)\[[^\]]*]\(([^)]+)\)/g);

  for (const match of links) {
    const target = match[1]?.trim().replace(/^<|>$/g, "");
    if (
      !target ||
      target.startsWith("#") ||
      /^[a-z][a-z0-9+.-]*:/i.test(target) ||
      !target.split("#", 1)[0]?.toLowerCase().endsWith(".md")
    ) {
      continue;
    }

    let localPath: string;
    try {
      localPath = decodeURIComponent(target.split("#", 1)[0] ?? "");
    } catch {
      issues.push(issue(path, `Referenced Markdown path is not valid URL-encoded text: ${target}`));
      continue;
    }
    const resolved = resolve(dirname(path), localPath);
    if (!existsSync(resolved) || !statSync(resolved).isFile()) {
      issues.push(issue(path, `Referenced Markdown file does not exist: ${localPath}`));
    }
  }

  return issues;
}

function validateSkill(path: string, shipped: boolean, shippedNames: readonly string[] = []): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const source = readFileSync(path, "utf8");
  const metadata = frontmatter(source);

  if (!metadata) {
    return [issue(path, "SKILL.md must start with YAML frontmatter")];
  }

  const folder = basename(dirname(path));
  if (shipped && HOST_RESERVED_SKILL_NAMES.has(folder)) {
    issues.push(issue(path, `Skill name "${folder}" is reserved by a host first-party skill and would be shadowed; use a methodrail- prefixed name`));
  }
  if (typeof metadata.name !== "string" || metadata.name.trim() === "") {
    issues.push(issue(path, "Skill frontmatter requires a non-empty name"));
  } else if (metadata.name !== folder) {
    issues.push(issue(path, `Skill name "${metadata.name}" must match folder "${folder}"`));
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.name) || metadata.name.length > 64) {
    issues.push(issue(path, "Skill name must be lowercase kebab-case and at most 64 characters"));
  }

  if (typeof metadata.description !== "string" || metadata.description.trim() === "") {
    issues.push(issue(path, "Skill frontmatter requires a non-empty description"));
  } else if (metadata.description.length > 1024) {
    issues.push(issue(path, "Skill description must be at most 1024 characters"));
  }

  if (
    metadata["disable-model-invocation"] !== undefined &&
    typeof metadata["disable-model-invocation"] !== "boolean"
  ) {
    issues.push(issue(path, "disable-model-invocation must be a boolean when present"));
  }
  if (shipped) {
    for (const message of nameIssues(folder)) issues.push(issue(path, message));
    if (!EXPLICIT_SKILLS.has(folder) && typeof metadata.description === "string") {
      for (const message of [
        descriptionLengthIssue(metadata.description),
        descriptionIntentIssue(folder, metadata.description),
      ]) {
        if (message) issues.push(issue(path, message));
      }
    }
    const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
    for (const message of firstMentionIssues(folder, body, shippedNames)) issues.push(issue(path, message));
    const description = typeof metadata.description === "string" ? metadata.description : "";
    for (const message of retiredNameIssues(`${description}\n${body}`, RETIRED_SKILLS)) issues.push(issue(path, message));
  }
  if (EXPLICIT_SKILLS.has(folder) && metadata["disable-model-invocation"] !== true) {
    issues.push(issue(path, `${folder} must set disable-model-invocation: true`));
  }
  if (shipped) {
    // Z Code ignores disable-model-invocation and reads when_to_use instead, so
    // explicit skills must carry the guard there. Model-invoked skills rely on
    // their description; when_to_use is optional for them. Fixture- and
    // project-local skills are consumer artifacts and skip this.
    const explicit = EXPLICIT_SKILLS.has(folder);
    const whenToUse = metadata.when_to_use;
    if (whenToUse === undefined) {
      if (explicit) issues.push(issue(path, "Explicit skills require a non-empty when_to_use guard"));
    } else if (typeof whenToUse !== "string" || whenToUse.trim() === "") {
      issues.push(issue(path, "Skill when_to_use must be a non-empty string when present"));
    } else if (whenToUse.length > 1024) {
      issues.push(issue(path, "Skill when_to_use must be at most 1024 characters"));
    } else if (whenToUse.includes(": ")) {
      issues.push(issue(path, "Skill when_to_use must not contain ': ' (breaks flat frontmatter parsers)"));
    } else {
      const prefix = (SUGGEST_ONLY_SKILLS as readonly string[]).includes(folder)
        ? "Suggest-only"
        : "Explicit request only";
      if (explicit && !whenToUse.startsWith(prefix)) {
        issues.push(issue(path, `${folder} when_to_use must start with "${prefix}"`));
      }
    }
  }
  if (
    metadata.paths !== undefined &&
    typeof metadata.paths !== "string" &&
    !(Array.isArray(metadata.paths) && metadata.paths.every((value) => typeof value === "string"))
  ) {
    issues.push(issue(path, "paths must be a string or an array of strings when present"));
  }

  const lines = lineCount(source);
  if (lines >= MAX_SKILL_LINES) {
    issues.push(issue(path, `Skill must stay under ${MAX_SKILL_LINES} lines (found ${lines})`));
  }

  issues.push(...validateMarkdownLinks(path, source));
  return issues;
}

function validateSkillEvals(skillPath: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const skill = basename(dirname(skillPath));
  const evalDir = join(dirname(skillPath), "evals");
  const evalFiles = walk(evalDir, (path) => path.endsWith(".yaml") || path.endsWith(".yml"));
  let positive = false;
  let negative = false;

  for (const path of evalFiles) {
    try {
      const fixture: unknown = parse(readFileSync(path, "utf8"));
      if (!isRecord(fixture)) {
        issues.push(issue(path, "Eval fixture must contain a YAML object"));
        continue;
      }
      if (typeof fixture.id !== "string" || typeof fixture.kind !== "string") {
        issues.push(issue(path, "Eval fixture requires string id and kind fields"));
      }
      if (fixture.skill !== skill) {
        issues.push(issue(path, `Eval fixture skill must be "${skill}"`));
      }
      const input = fixture.input;
      if (!isRecord(input) || typeof input.prompt !== "string" || input.prompt.trim() === "") {
        issues.push(issue(path, "Eval fixture requires a non-empty input.prompt"));
      }
      const expected = fixture.expected;
      const skills = isRecord(expected) && isRecord(expected.skills) ? expected.skills : undefined;
      const required = skills && Array.isArray(skills.required) ? skills.required : [];
      const forbidden = skills && Array.isArray(skills.forbidden) ? skills.forbidden : [];
      if (required.includes(skill)) positive = true;
      if (forbidden.includes(skill)) negative = true;
    } catch (error) {
      issues.push(issue(path, `Eval fixture is invalid YAML: ${(error as Error).message}`));
    }
  }

  if (!positive) issues.push(issue(evalDir, `Missing positive routing coverage for ${skill}`));
  if (!negative) issues.push(issue(evalDir, `Missing negative routing coverage for ${skill}`));
  return issues;
}

function validatePlugin(root: string): ValidationIssue[] {
  const path = join(root, ".cursor-plugin", "plugin.json");
  if (!existsSync(path)) return [];

  try {
    const value: unknown = JSON.parse(readFileSync(path, "utf8"));
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return [issue(path, "plugin.json must contain a JSON object")];
    }

    const plugin = value as Record<string, unknown>;
    const issues: ValidationIssue[] = [];
    for (const field of ["name", "version", "description"]) {
      if (typeof plugin[field] !== "string" || plugin[field].trim() === "") {
        issues.push(issue(path, `plugin.json requires a non-empty ${field}`));
      }
    }
    if (
      typeof plugin.name === "string" &&
      !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(plugin.name)
    ) {
      issues.push(issue(path, "plugin.json name must be lowercase and use only letters, numbers, dots, or hyphens"));
    }
    if (
      typeof plugin.version === "string" &&
      !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(plugin.version)
    ) {
      issues.push(issue(path, "plugin.json version must be semantic version syntax"));
    }
    for (const component of ["skills", "rules"]) {
      const configured = plugin[component];
      if (configured === undefined) continue;
      const configuredPaths =
        typeof configured === "string"
          ? [configured]
          : Array.isArray(configured) && configured.every((value) => typeof value === "string")
            ? configured
            : undefined;
      if (!configuredPaths) {
        issues.push(issue(path, `${component} must be a path string or string array when configured`));
        continue;
      }
      for (const configuredPath of configuredPaths) {
        if (!existsSync(resolve(root, configuredPath))) {
          issues.push(issue(path, `Configured ${component} path does not exist: ${configuredPath}`));
        }
      }
    }
    return issues;
  } catch (error) {
    return [issue(path, `plugin.json is not valid JSON: ${(error as Error).message}`)];
  }
}

const OBSERVATIONAL_HOOK_EVENTS = new Set([
  "sessionStart",
  "sessionEnd",
  "postToolUse",
  "postToolUseFailure",
  "subagentStop",
  "afterShellExecution",
  "afterMCPExecution",
  "afterFileEdit",
  "afterAgentResponse",
  "afterAgentThought",
  "preCompact",
  "stop",
]);

function validateHooks(root: string): ValidationIssue[] {
  const manifestPath = join(root, ".cursor-plugin", "plugin.json");
  if (!existsSync(manifestPath)) return [];
  let hooksRel: unknown;
  try {
    hooksRel = (JSON.parse(readFileSync(manifestPath, "utf8")) as Record<string, unknown>).hooks;
  } catch {
    return [];
  }
  if (hooksRel === undefined) return [];
  if (typeof hooksRel !== "string") return [issue(manifestPath, "plugin.json hooks must be a path string")];
  const hooksPath = join(root, hooksRel);
  if (!existsSync(hooksPath)) return [issue(hooksPath, "hooks config referenced by plugin.json does not exist")];
  const issues: ValidationIssue[] = [];
  let config: Record<string, unknown>;
  try {
    config = JSON.parse(readFileSync(hooksPath, "utf8")) as Record<string, unknown>;
  } catch {
    return [issue(hooksPath, "hooks.json is not valid JSON")];
  }
  const hooks = config.hooks;
  if (hooks === null || typeof hooks !== "object") return [issue(hooksPath, "hooks.json requires a hooks object")];
  for (const [event, entries] of Object.entries(hooks as Record<string, unknown>)) {
    if (!OBSERVATIONAL_HOOK_EVENTS.has(event)) {
      issues.push(
        issue(hooksPath, `${event} is not an observational hook event; Methodrail hooks must stay observational`),
      );
    }
    if (!Array.isArray(entries)) {
      issues.push(issue(hooksPath, `${event} must be an array of hook entries`));
      continue;
    }
    for (const entry of entries) {
      const record = isRecord(entry) ? entry : {};
      const command = record.command;
      if (typeof command !== "string") {
        issues.push(issue(hooksPath, `${event} entry requires a command string`));
        continue;
      }
      const script = command.split(/\s+/)[0] ?? "";
      if (!existsSync(join(root, script))) issues.push(issue(hooksPath, `${event} command ${script} does not exist`));
      if (record.timeout === undefined) issues.push(issue(hooksPath, `${event} entry must declare a timeout`));
      if (record.failClosed === true) issues.push(issue(hooksPath, `${event} entry must not fail closed`));
    }
  }
  return issues;
}

function validateMethodrailStructure(root: string, skillPaths: string[]): ValidationIssue[] {
  const packagePath = join(root, "package.json");
  if (!existsSync(packagePath)) return [];

  let packageJson: unknown;
  try {
    packageJson = JSON.parse(readFileSync(packagePath, "utf8"));
  } catch {
    return [];
  }
  if (!isRecord(packageJson) || packageJson.name !== "methodrail") return [];

  const issues: ValidationIssue[] = [];
  const pluginPath = join(root, ".cursor-plugin", "plugin.json");
  const rulePath = join(root, "rules", "methodrail.mdc");
  if (!existsSync(pluginPath)) issues.push(issue(pluginPath, "Methodrail requires a Cursor plugin manifest"));
  if (!existsSync(rulePath)) issues.push(issue(rulePath, "Methodrail requires its small global rule"));

  const discovered = new Set(skillPaths.map((path) => basename(dirname(path))));
  for (const skill of REQUIRED_SKILLS) {
    if (!discovered.has(skill)) {
      issues.push(issue(join(root, "skills", skill), `Missing required Methodrail skill: ${skill}`));
    }
  }

  if (existsSync(pluginPath)) {
    try {
      const plugin: unknown = JSON.parse(readFileSync(pluginPath, "utf8"));
      if (
        isRecord(plugin) &&
        typeof packageJson.version === "string" &&
        plugin.version !== packageJson.version
      ) {
        issues.push(issue(pluginPath, "Plugin and package versions must agree"));
      }
      if (isRecord(plugin) && plugin.hooks !== "./hooks/cursor.json") {
        issues.push(
          issue(pluginPath, "Cursor hooks must stay at ./hooks/cursor.json so Z Code can own hooks/hooks.json"),
        );
      }
    } catch {
      // validatePlugin reports malformed JSON.
    }
  }

  if (typeof packageJson.version === "string") {
    issues.push(...validateZcodeHost(root, packageJson.version));
    issues.push(...validateClaudeHost(root, packageJson.version));
    issues.push(...validateKimiHost(root, packageJson.version));
  }

  const lockPath = join(root, "package-lock.json");
  if (existsSync(lockPath) && typeof packageJson.version === "string") {
    try {
      const lock: unknown = JSON.parse(readFileSync(lockPath, "utf8"));
      const lockPackages = isRecord(lock) && isRecord(lock.packages) ? lock.packages : undefined;
      const lockRoot = lockPackages && isRecord(lockPackages[""]) ? lockPackages[""] : undefined;
      if (!isRecord(lock) || lock.version !== packageJson.version || lockRoot?.version !== packageJson.version) {
        issues.push(issue(lockPath, "Package lock and package versions must agree"));
      }
    } catch {
      issues.push(issue(lockPath, "package-lock.json is not valid JSON"));
    }
  }

  for (const obsolete of ["workflows", "protocols", "rigor"]) {
    const path = join(root, obsolete);
    if (walk(path, () => true).length > 0) {
      issues.push(issue(path, `Obsolete v0.1 directory must be removed: ${obsolete}`));
    }
  }
  for (const obsoletePath of [
    "src/cli.ts",
    "src/router.ts",
    "src/engine.ts",
    "src/packets.ts",
    "bin/methodrail",
  ]) {
    const path = join(root, obsoletePath);
    if (existsSync(path)) issues.push(issue(path, `Obsolete v0.1 runtime path must be removed: ${obsoletePath}`));
  }
  const obsoleteScripts = [
    "bootstrap-content.mjs",
    "bootstrap-rest.mjs",
    "generate-adapters",
    "eval",
  ];
  for (const script of obsoleteScripts) {
    const path = join(root, "scripts", script);
    if (existsSync(path)) issues.push(issue(path, `Obsolete v0.1 script must be removed: ${script}`));
  }

  for (const relativePath of REQUIRED_REFERENCES) {
    const path = join(root, relativePath);
    if (!existsSync(path)) {
      issues.push(issue(path, `Missing required methodology reference: ${relativePath}`));
    }
  }
  for (const relativePath of [
    "THIRD_PARTY_NOTICES.md",
    "docs/upstream-maintenance.md",
    "upstreams/README.md",
    "upstreams/matt-pocock.yaml",
    "upstreams/pstack.yaml",
    "upstreams/superpowers.yaml",
    "upstreams/ponytail.yaml",
    "upstreams/karpathy-guidelines.yaml",
    "upstreams/addy-osmani.yaml",
    "upstreams/shadcn-improve.yaml",
  ]) {
    const path = join(root, relativePath);
    if (!existsSync(path)) {
      issues.push(issue(path, `Missing required provenance file: ${relativePath}`));
    }
  }

  const referencesRoot = join(root, "references");
  for (const path of walk(referencesRoot, (file) => file.endsWith(".md"))) {
    issues.push(...validateMarkdownLinks(path, readFileSync(path, "utf8")));
  }
  for (const doc of ["README.md", "CONTRIBUTING.md"]) {
    const path = join(root, doc);
    if (existsSync(path)) issues.push(...validateMarkdownLinks(path, readFileSync(path, "utf8")));
  }

  issues.push(...validateMaintainerEvals(root));
  issues.push(...validateUpstreamFidelity(root, skillPaths));
  issues.push(...validateFamilyInvariant(root));
  issues.push(...validateObsoleteTerms(root));
  issues.push(...validateProjectMdQuality(root));
  issues.push(...validateKnowledgeNotes(root));
  issues.push(...validateEvalHarness(root));

  const obsoleteSkill = join(root, "skills", "writing-great-skills");
  if (existsSync(obsoleteSkill)) {
    issues.push(issue(obsoleteSkill, "Do not ship writing-great-skills; writing-for-agents superseded it"));
  }

  if (
    isRecord(packageJson.repository) &&
    typeof packageJson.repository.url === "string" &&
    !packageJson.repository.url.includes("github.com/Odineer/Methodrail")
  ) {
    issues.push(issue(packagePath, "package.json repository URL must point at Odineer/Methodrail"));
  }

  return issues;
}

function validateMaintainerEvals(root: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const evalsRoot = join(root, "evals");
  for (const kind of REQUIRED_EVAL_KINDS) {
    const dir = join(evalsRoot, kind);
    const files = walk(dir, (path) => path.endsWith(".yaml") || path.endsWith(".yml"));
    if (files.length === 0) {
      issues.push(issue(dir, `Missing maintainer ${kind} eval fixtures`));
      continue;
    }
    for (const path of files) {
      try {
        const fixture: unknown = parse(readFileSync(path, "utf8"));
        if (!isRecord(fixture)) {
          issues.push(issue(path, "Eval fixture must contain a YAML object"));
          continue;
        }
        if (typeof fixture.id !== "string" || typeof fixture.kind !== "string") {
          issues.push(issue(path, "Eval fixture requires string id and kind fields"));
        } else if (fixture.kind !== kind) {
          issues.push(issue(path, `Eval fixture kind must be "${kind}"`));
        }
        const input = fixture.input;
        if (!isRecord(input) || typeof input.prompt !== "string" || input.prompt.trim() === "") {
          issues.push(issue(path, "Eval fixture requires a non-empty input.prompt"));
        }
      } catch (error) {
        issues.push(issue(path, `Eval fixture is invalid YAML: ${(error as Error).message}`));
      }
    }
  }

  const covered = new Set<string>();
  for (const path of walk(join(evalsRoot, "behavioral"), (file) => file.endsWith(".yaml") || file.endsWith(".yml"))) {
    try {
      const fixture: unknown = parse(readFileSync(path, "utf8"));
      if (isRecord(fixture) && typeof fixture.skill === "string") covered.add(fixture.skill);
    } catch {
      // Shape errors are reported above.
    }
  }
  for (const skill of REQUIRED_BEHAVIORAL_SKILLS) {
    if (!covered.has(skill)) {
      issues.push(
        issue(join(evalsRoot, "behavioral"), `Missing behavioral eval coverage for ${skill}`),
      );
    }
  }

  const fixturesReadme = join(evalsRoot, "fixtures", "README.md");
  if (!existsSync(fixturesReadme)) {
    issues.push(issue(fixturesReadme, "Maintainer eval fixtures require a README"));
  }

  return issues;
}

function validateEvalIds(root: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seen = new Map<string, string>();
  const files = walk(root, (path) => path.endsWith(".yaml") || path.endsWith(".yml")).filter(
    (path) => path.includes(`${sep}evals${sep}`),
  );
  for (const path of files) {
    try {
      const fixture: unknown = parse(readFileSync(path, "utf8"));
      if (!isRecord(fixture) || typeof fixture.id !== "string") continue;
      const previous = seen.get(fixture.id);
      if (previous) {
        issues.push(issue(path, `Duplicate eval id "${fixture.id}" also used by ${previous}`));
      } else {
        seen.set(fixture.id, relative(root, path).split(sep).join("/"));
      }
    } catch {
      // Skill coverage validation reports malformed per-skill fixtures.
    }
  }
  return issues;
}

function validateGlobalRules(root: string): ValidationIssue[] {
  const candidates = [join(root, "rules"), join(root, ".cursor", "rules")];
  const paths = candidates.flatMap((dir) => walk(dir, (path) => path.endsWith(".mdc")));
  const issues: ValidationIssue[] = [];

  for (const path of paths) {
    const source = readFileSync(path, "utf8");
    const metadata = frontmatter(source);
    if (!metadata) {
      issues.push(issue(path, "Cursor rule must start with YAML frontmatter"));
      continue;
    }
    if (typeof metadata.description !== "string" || metadata.description.trim() === "") {
      issues.push(issue(path, "Cursor rule requires a non-empty description"));
    }
    if (metadata.alwaysApply !== true) {
      issues.push(issue(path, "Global Cursor rule must set alwaysApply: true"));
    }
    const lines = lineCount(source);
    if (lines > MAX_GLOBAL_RULE_LINES) {
      issues.push(
        issue(path, `Global Cursor rule must stay at or below ${MAX_GLOBAL_RULE_LINES} lines`),
      );
    }
    if (source.length > MAX_GLOBAL_RULE_CHARS) {
      issues.push(
        issue(
          path,
          `Global Cursor rule must stay at or below ${MAX_GLOBAL_RULE_CHARS} characters (found ${source.length})`,
        ),
      );
    }
    for (const banned of ["wayfinder", "interrogate", "capability map", "rigor table", "skill graph"]) {
      if (source.toLowerCase().includes(banned)) {
        issues.push(issue(path, `Global Cursor rule must not embed methodology detail: ${banned}`));
      }
    }
  }

  return issues;
}

function validateUpstreamFidelity(root: string, skillPaths: string[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const valid = [...VALID_FIDELITY].join("|");
  const pattern = new RegExp(`^Fidelity:\\s*(${valid})\\s*$`, "m");

  for (const skillPath of skillPaths) {
    if (!skillPath.startsWith(join(root, "skills"))) continue;
    const skillDir = dirname(skillPath);
    const upstreamPath = join(skillDir, "UPSTREAM.md");
    if (!existsSync(upstreamPath)) continue;
    const source = readFileSync(upstreamPath, "utf8");
    if (!pattern.test(source)) {
      issues.push(
        issue(
          upstreamPath,
          `UPSTREAM.md must declare Fidelity as one of: ${[...VALID_FIDELITY].join(", ")}`,
        ),
      );
    }
  }

  return issues;
}

function validateZcodeHost(root: string, packageVersion: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const pluginPath = join(root, ".zcode-plugin", "plugin.json");
  const marketPath = join(root, "marketplace.json");
  const hooksPath = join(root, "hooks", "hooks.json");
  if (!existsSync(pluginPath)) {
    return [issue(pluginPath, "Missing Z Code plugin manifest")];
  }
  let plugin: Record<string, unknown>;
  try {
    const value: unknown = JSON.parse(readFileSync(pluginPath, "utf8"));
    if (!isRecord(value)) return [issue(pluginPath, "Z Code plugin.json must contain a JSON object")];
    plugin = value;
  } catch (error) {
    return [issue(pluginPath, `Z Code plugin.json is not valid JSON: ${(error as Error).message}`)];
  }
  if (plugin.name !== "methodrail") issues.push(issue(pluginPath, "Z Code plugin name must be methodrail"));
  if (plugin.version !== packageVersion) {
    issues.push(issue(pluginPath, "Z Code plugin and package versions must agree"));
  }
  if (plugin.skills !== "skills") {
    issues.push(issue(pluginPath, "Z Code plugin must use the canonical skills tree"));
  }
  if (plugin.hooks !== undefined || plugin.rules !== undefined) {
    issues.push(issue(pluginPath, "Z Code plugin must not declare Cursor rules or a second hooks path"));
  }
  if (!existsSync(marketPath)) {
    issues.push(issue(marketPath, "Missing Z Code marketplace.json"));
  } else {
    try {
      const market: unknown = JSON.parse(readFileSync(marketPath, "utf8"));
      const entry =
        isRecord(market) && Array.isArray(market.plugins) ? market.plugins.find((item) => isRecord(item)) : undefined;
      if (!isRecord(market) || market.name !== "methodrail" || !isRecord(entry)) {
        issues.push(issue(marketPath, "marketplace.json must name methodrail and list a plugin"));
      } else if (entry.name !== "methodrail" || entry.source !== "./" || entry.version !== packageVersion) {
        issues.push(issue(marketPath, "marketplace.json must point at this repository and match the package version"));
      }
    } catch (error) {
      issues.push(issue(marketPath, `marketplace.json is not valid JSON: ${(error as Error).message}`));
    }
  }
  if (!existsSync(hooksPath)) {
    issues.push(issue(hooksPath, "Missing Z Code hooks/hooks.json"));
    return issues;
  }
  try {
    const config: unknown = JSON.parse(readFileSync(hooksPath, "utf8"));
    const hooks = isRecord(config) && isRecord(config.hooks) ? config.hooks : undefined;
    const events = hooks ? Object.keys(hooks) : [];
    if (!hooks || events.length !== 1 || events[0] !== "SessionStart") {
      issues.push(issue(hooksPath, "Z Code hooks must declare only SessionStart"));
    } else {
      const serialized = JSON.stringify(hooks);
      if (!serialized.includes("scripts/hooks/session-start.sh")) {
        issues.push(issue(hooksPath, "SessionStart must run scripts/hooks/session-start.sh"));
      }
      // Claude Code auto-loads this file from the plugin root, so the command
      // must resolve under either host's plugin-root variable.
      if (!serialized.includes("${CLAUDE_PLUGIN_ROOT:-${ZCODE_PLUGIN_ROOT}}")) {
        issues.push(issue(hooksPath, "SessionStart command must resolve ${CLAUDE_PLUGIN_ROOT:-${ZCODE_PLUGIN_ROOT}}"));
      }
    }
    const script = join(root, "scripts", "hooks", "session-start.sh");
    if (!existsSync(script)) issues.push(issue(script, "Missing session hook"));
  } catch (error) {
    issues.push(issue(hooksPath, `Z Code hooks.json is not valid JSON: ${(error as Error).message}`));
  }
  return issues;
}

function validateClaudeHost(root: string, packageVersion: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const pluginPath = join(root, ".claude-plugin", "plugin.json");
  const marketPath = join(root, ".claude-plugin", "marketplace.json");
  if (!existsSync(pluginPath)) return [issue(pluginPath, "Missing Claude Code plugin manifest")];
  try {
    const plugin: unknown = JSON.parse(readFileSync(pluginPath, "utf8"));
    if (!isRecord(plugin)) {
      issues.push(issue(pluginPath, "Claude Code plugin.json must contain a JSON object"));
    } else {
      if (plugin.name !== "methodrail") issues.push(issue(pluginPath, "Claude Code plugin name must be methodrail"));
      if (plugin.version !== packageVersion) {
        issues.push(issue(pluginPath, "Claude Code plugin and package versions must agree"));
      }
      // Default skills/ and hooks/hooks.json load automatically; a declared path
      // would add a second skills tree or merge a second hook set.
      for (const key of ["skills", "hooks", "commands", "agents"]) {
        if (plugin[key] !== undefined) {
          issues.push(issue(pluginPath, `Claude Code plugin must rely on the default ${key} location`));
        }
      }
    }
  } catch (error) {
    issues.push(issue(pluginPath, `Claude Code plugin.json is not valid JSON: ${(error as Error).message}`));
  }
  if (!existsSync(marketPath)) {
    issues.push(issue(marketPath, "Missing Claude Code marketplace.json"));
    return issues;
  }
  try {
    const market: unknown = JSON.parse(readFileSync(marketPath, "utf8"));
    const entry =
      isRecord(market) && Array.isArray(market.plugins) ? market.plugins.find((item) => isRecord(item)) : undefined;
    if (!isRecord(market) || market.name !== "methodrail" || !isRecord(market.owner) || !isRecord(entry)) {
      issues.push(issue(marketPath, "Claude Code marketplace.json must name methodrail, an owner, and a plugin"));
    } else if (entry.name !== "methodrail" || entry.source !== "./" || entry.version !== packageVersion) {
      issues.push(issue(marketPath, "Claude Code marketplace.json must point at this repository and match the package version"));
    }
  } catch (error) {
    issues.push(issue(marketPath, `Claude Code marketplace.json is not valid JSON: ${(error as Error).message}`));
  }
  return issues;
}

function validateKimiHost(root: string, packageVersion: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const pluginPath = join(root, ".kimi-plugin", "plugin.json");
  if (!existsSync(pluginPath)) {
    return [issue(pluginPath, "Missing Kimi Code plugin manifest")];
  }
  let plugin: Record<string, unknown>;
  try {
    const value: unknown = JSON.parse(readFileSync(pluginPath, "utf8"));
    if (!isRecord(value)) return [issue(pluginPath, "Kimi Code plugin.json must contain a JSON object")];
    plugin = value;
  } catch (error) {
    return [issue(pluginPath, `Kimi Code plugin.json is not valid JSON: ${(error as Error).message}`)];
  }
  if (plugin.name !== "methodrail") issues.push(issue(pluginPath, "Kimi Code plugin name must be methodrail"));
  if (plugin.version !== packageVersion) {
    issues.push(issue(pluginPath, "Kimi Code plugin and package versions must agree"));
  }
  if (plugin.skills !== "./skills/") {
    issues.push(issue(pluginPath, "Kimi Code plugin must use the canonical skills tree"));
  }
  // systemPromptPath injects the projected family invariant; a Kimi session
  // hook would duplicate the Claude/Z Code hook's job.
  if (plugin.systemPromptPath !== "./adapters/kimi/AGENTS.md") {
    issues.push(
      issue(pluginPath, "Kimi Code plugin must inject the projected invariant through systemPromptPath"),
    );
  }
  for (const key of ["hooks", "commands", "agents", "mcpServers", "sessionStart"]) {
    if (plugin[key] !== undefined) {
      issues.push(issue(pluginPath, `Kimi Code plugin must not declare ${key}`));
    }
  }
  return issues;
}

function validateFamilyInvariant(root: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const canonicalPath = join(root, "references", "methodrail-family-invariant.md");
  if (!existsSync(canonicalPath)) {
    return [issue(canonicalPath, "Missing canonical Methodrail family invariant")];
  }
  try {
    const body = readCanonicalInvariant(root);
    const projections = hostProjections(body);
    for (const [relativePath, expected] of Object.entries(projections)) {
      const path = join(root, relativePath);
      if (!existsSync(path)) {
        issues.push(issue(path, `Missing host projection of the family invariant: ${relativePath}`));
        continue;
      }
      const actual = readFileSync(path, "utf8");
      if (actual !== expected) {
        issues.push(
          issue(path, "Host projection is out of date; run tsx src/project-family-invariant.ts"),
        );
      }
    }
  } catch (error) {
    issues.push(issue(canonicalPath, (error as Error).message));
  }
  return issues;
}

function validateTokenBudget(root: string): ValidationIssue[] {
  if (!existsSync(join(root, "skills")) || !existsSync(join(root, "references", "methodrail-family-invariant.md"))) return [];
  return checkBudget(root).map((message) => issue(join(root, BUDGET_FILE), message));
}

function validateObsoleteTerms(root: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const banned = ["control adapter", "result packet", "runtime adapter"];
  const roots = ["skills", "references", "adapters", "rules", "docs"].map((dir) => join(root, dir));
  for (const base of roots) {
    for (const path of walk(base, (file) => file.endsWith(".md") || file.endsWith(".mdc"))) {
      const relativePath = relative(root, path).split(sep).join("/");
      if (relativePath.startsWith("docs/internal/") || relativePath === "CHANGELOG.md") continue;
      const source = readFileSync(path, "utf8").toLowerCase();
      for (const term of banned) {
        if (source.includes(term)) {
          issues.push(issue(path, `Obsolete architecture term must not appear: ${term}`));
        }
      }
    }
  }
  return issues;
}

function validateProjectMdQuality(root: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const path of walk(root, (file) => basename(file) === "PROJECT.md")) {
    const normalized = relative(root, path).split(sep).join("/");
    if (normalized.startsWith("evals/runners/artifacts/")) continue;
    if (!normalized.includes(".methodrail/")) continue;
    if (!normalized.endsWith("PROJECT.md")) continue;
    const quality =
      normalized.startsWith("evals/") || normalized.startsWith("tests/")
        ? evaluateProjectMd(readFileSync(path, "utf8"))
        : evaluateProjectMdFile(path, root);
    for (const message of quality.issues) {
      issues.push(issue(path, message));
    }
  }
  return issues;
}

function validateKnowledgeNotes(root: string): ValidationIssue[] {
  const report = evaluateRepositoryKnowledge(root);
  return report.errors.map((item) => issue(item.path, item.message));
}

function validateEvalHarness(root: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const runner = join(root, "evals", "runners", "cli.ts");
  const reports = join(root, "evals", "reports", "README.md");
  if (!existsSync(runner)) issues.push(issue(runner, "Missing maintainer eval runner"));
  if (!existsSync(reports)) issues.push(issue(reports, "Missing eval reports README"));
  for (const name of REQUIRED_COMPOSITION_FIXTURES) {
    const dir = join(root, "evals", "fixtures", name);
    const task = join(dir, "task.md");
    const expected = join(dir, "expected.yaml");
    if (!existsSync(dir)) issues.push(issue(dir, `Missing composition fixture: ${name}`));
    if (!existsSync(task)) issues.push(issue(task, `Missing task.md for fixture ${name}`));
    if (!existsSync(expected)) {
      issues.push(issue(expected, `Missing expected.yaml for fixture ${name}`));
    }
  }
  return issues;
}

function namedSkills(fixture: Record<string, unknown>): unknown[] {
  const lists: unknown[] = [fixture.required_skills, fixture.forbidden_skills];
  const expected = fixture.expected;
  if (isRecord(expected) && isRecord(expected.skills)) {
    lists.push(expected.skills.required, expected.skills.forbidden, expected.skills.optional);
  }
  return lists.flatMap((list) => (Array.isArray(list) ? list : []));
}

// A retired or misspelled skill name in an eval makes a correct run score as a miss.
function validateEvalSkillNames(root: string, skillPaths: string[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const known = new Set(skillPaths.map((path) => basename(dirname(path))));
  const files = walk(root, (path) => path.endsWith(".yaml") || path.endsWith(".yml")).filter(
    (path) => path.includes(`${sep}evals${sep}`) && !path.includes(`${sep}baselines${sep}`),
  );
  for (const path of files) {
    try {
      const fixture: unknown = parse(readFileSync(path, "utf8"));
      if (!isRecord(fixture)) continue;
      for (const name of namedSkills(fixture)) {
        if (typeof name === "string" && !known.has(name)) {
          issues.push(issue(path, `Eval names unknown skill "${name}"`));
        }
      }
    } catch {
      // Skill coverage validation reports malformed per-skill fixtures.
    }
  }
  return issues;
}

// A shipped skill that shares a name with a host's first-party skill is a documentation
// requirement on a namespaced host: the install docs must show the prefixed form.
function validateHostNameCollisions(root: string, shippedNames: readonly string[]): ValidationIssue[] {
  const installPath = join(root, "docs", "install.md");
  const install = existsSync(installPath) ? readFileSync(installPath, "utf8") : "";
  const issues: ValidationIssue[] = [];
  for (const { host, name } of reservedOnNamespacedHosts()) {
    if (shippedNames.includes(name) && !install.includes(`/methodrail:${name}`)) {
      issues.push(
        issue(installPath, `Skill "${name}" collides with a ${host} first-party skill; docs/install.md must show /methodrail:${name}`),
      );
    }
  }
  return issues;
}

export function validateRepository(root: string): ValidationResult {
  const absoluteRoot = resolve(root);
  const issues: ValidationIssue[] = [];
  const files = walk(absoluteRoot, () => true);
  const skillPaths = files.filter((path) => basename(path) === SKILL_FILE);

  for (const path of files.filter((path) => basename(path) === LEGACY_SKILL_FILE)) {
    issues.push(issue(path, "Legacy skill.yaml is not allowed; use native SKILL.md frontmatter"));
  }
  const shippedNames = skillPaths
    .filter((path) => path.startsWith(join(absoluteRoot, "skills") + sep))
    .map((path) => basename(dirname(path)));
  issues.push(...validateHostNameCollisions(absoluteRoot, shippedNames));
  for (const path of skillPaths) {
    issues.push(...validateSkill(path, path.startsWith(join(absoluteRoot, "skills") + sep), shippedNames));
    if (path.includes(`${sep}skills${sep}`) && path.startsWith(join(absoluteRoot, "skills"))) {
      issues.push(...validateSkillEvals(path));
    }
  }

  issues.push(...validatePlugin(absoluteRoot));
  issues.push(...validateHooks(absoluteRoot));
  issues.push(...validateGlobalRules(absoluteRoot));
  issues.push(...validateTokenBudget(absoluteRoot));
  issues.push(...validateMethodrailStructure(absoluteRoot, skillPaths));
  issues.push(...validateEvalIds(absoluteRoot));
  issues.push(...validateEvalSkillNames(absoluteRoot, skillPaths));
  issues.sort((left, right) =>
    `${left.path}\0${left.message}`.localeCompare(`${right.path}\0${right.message}`),
  );

  return { ok: issues.length === 0, issues };
}

export function formatValidation(result: ValidationResult, root: string): string {
  if (result.ok) return "Repository validation passed.";
  return result.issues
    .map(({ path, message }) => `${relative(root, path).split(sep).join("/")}: ${message}`)
    .join("\n");
}

function main(): void {
  const root = resolve(process.argv[2] ?? process.cwd());
  const result = validateRepository(root);
  console.log(formatValidation(result, root));
  if (!result.ok) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
