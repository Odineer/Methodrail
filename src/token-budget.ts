import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse } from "yaml";
import { readCanonicalInvariant } from "./family-invariant.js";
import { estimateTokens } from "./tokens.js";

// Token budget for the always-loaded layer and each skill's body and links.
// Ceilings only go down; raising one needs a recorded reason in `raises`.

export const BUDGET_FILE = "evals/token-budget.json";

export interface SkillBudget {
  /** Tokens of SKILL.md without frontmatter. */
  body: number;
  /** Tokens of every other runtime file in the skill folder (references, templates). */
  linked: number;
}

export interface Budget {
  always_loaded_total: number;
  invariant: number;
  /** name + description + when_to_use of every model-invocable shipped skill. */
  skill_listing: number;
  skills: Record<string, SkillBudget>;
}

export interface BudgetFile {
  note: string;
  /** Values recorded when the budget was introduced. Never edited. */
  baseline: Budget;
  /** Maximum allowed values. Lower them as text shrinks. */
  ceilings: Budget;
  /** Reason for each ceiling that sits above its baseline, keyed like "skills.how.body". */
  raises: Record<string, string>;
  /**
   * A renamed or merged skill's baseline is the sum of the skills it replaced,
   * keyed by the new name: { "catch-up": ["ketchup"] }.
   */
  aliases?: Record<string, string[]>;
}

function frontmatterOf(source: string): { data: Record<string, unknown>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };
  let data: Record<string, unknown> = {};
  try {
    const parsed = parse(match[1]!);
    if (parsed && typeof parsed === "object") data = parsed as Record<string, unknown>;
  } catch {
    // validateSkill reports malformed frontmatter
  }
  return { data, body: source.slice(match[0].length) };
}

function runtimeFiles(dir: string, current = dir, out: string[] = []): string[] {
  for (const name of readdirSync(current).sort()) {
    const path = join(current, name);
    const rel = relative(dir, path).split(sep).join("/");
    if (statSync(path).isDirectory()) {
      if (name === "evals" || name === "node_modules") continue;
      runtimeFiles(dir, path, out);
    } else if (rel !== "SKILL.md" && rel !== "UPSTREAM.md" && /\.(md|txt|yaml|yml|json|tsv)$/.test(name)) {
      out.push(path);
    }
  }
  return out;
}

export function measureBudget(root: string): Budget {
  const skillsDir = join(root, "skills");
  const skills: Record<string, SkillBudget> = {};
  let listing = 0;
  for (const name of readdirSync(skillsDir).sort()) {
    const skillFile = join(skillsDir, name, "SKILL.md");
    if (!existsSync(skillFile)) continue;
    const { data, body } = frontmatterOf(readFileSync(skillFile, "utf8"));
    const linked = runtimeFiles(join(skillsDir, name)).reduce(
      (sum, path) => sum + estimateTokens(readFileSync(path, "utf8")),
      0,
    );
    skills[name] = { body: estimateTokens(body), linked };
    if (data["disable-model-invocation"] !== true) {
      const text = [name, data.description, data.when_to_use].filter((v) => typeof v === "string").join(" ");
      listing += estimateTokens(text);
    }
  }
  const invariant = estimateTokens(readCanonicalInvariant(root));
  return { always_loaded_total: invariant + listing, invariant, skill_listing: listing, skills };
}

export function readBudgetFile(root: string): BudgetFile | null {
  const path = join(root, BUDGET_FILE);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8")) as BudgetFile;
}

function flatten(budget: Budget): Record<string, number> {
  const out: Record<string, number> = {
    always_loaded_total: budget.always_loaded_total,
    invariant: budget.invariant,
    skill_listing: budget.skill_listing,
  };
  for (const [name, skill] of Object.entries(budget.skills)) {
    out[`skills.${name}.body`] = skill.body;
    out[`skills.${name}.linked`] = skill.linked;
  }
  return out;
}

export function checkBudget(root: string): string[] {
  const file = readBudgetFile(root);
  if (!file) return [`${BUDGET_FILE} is missing; run npm run budget -- --init`];
  const problems: string[] = [];
  const current = flatten(measureBudget(root));
  const ceilings = flatten(file.ceilings);
  const baseline = flatten(file.baseline);
  for (const [name, olds] of Object.entries(file.aliases ?? {})) {
    for (const part of ["body", "linked"] as const) {
      const sum = olds.reduce((total, old) => total + (file.baseline.skills[old]?.[part] ?? 0), 0);
      baseline[`skills.${name}.${part}`] = sum;
    }
  }
  for (const [key, value] of Object.entries(current)) {
    const ceiling = ceilings[key];
    if (ceiling === undefined) {
      if (!file.raises[key]) problems.push(`${key} (${value} tokens) has no ceiling; add one with a reason in "raises"`);
      continue;
    }
    if (value > ceiling) {
      problems.push(`${key} is ${value} tokens, over its ceiling of ${ceiling}; shrink it or raise the ceiling with a reason`);
    }
  }
  for (const [key, ceiling] of Object.entries(ceilings)) {
    if (!(key in current)) problems.push(`${key} has a ceiling but no longer exists; remove it from ${BUDGET_FILE}`);
    const base = baseline[key];
    if ((base === undefined || ceiling > base) && !file.raises[key]) {
      problems.push(`${key} ceiling ${ceiling} exceeds its baseline ${base ?? "(none)"} without a reason in "raises"`);
    }
  }
  return problems;
}

export function formatBudget(root: string): string {
  const current = flatten(measureBudget(root));
  const file = readBudgetFile(root);
  const ceilings = file ? flatten(file.ceilings) : {};
  const baseline = file ? flatten(file.baseline) : {};
  const rows = Object.entries(current).map(
    ([key, value]) => `| ${key} | ${baseline[key] ?? ""} | ${ceilings[key] ?? ""} | ${value} |`,
  );
  return ["| key | baseline | ceiling | current |", "| --- | ---: | ---: | ---: |", ...rows, ""].join("\n");
}

/** Write a first budget file, or lower every ceiling to the current value. Never raises. */
export function writeBudget(root: string, mode: "init" | "lower"): void {
  const measured = measureBudget(root);
  const path = join(root, BUDGET_FILE);
  if (mode === "init") {
    const file: BudgetFile = {
      note: "Token ceilings (characters / 4). Lower them as text shrinks. Raising one needs a reason in raises. baseline is never edited.",
      baseline: measured,
      ceilings: measured,
      raises: {},
      aliases: {},
    };
    writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`);
    return;
  }
  const file = readBudgetFile(root);
  if (!file) throw new Error(`${BUDGET_FILE} is missing`);
  const next: Budget = JSON.parse(JSON.stringify(file.ceilings));
  next.always_loaded_total = Math.min(file.ceilings.always_loaded_total, measured.always_loaded_total);
  next.invariant = Math.min(file.ceilings.invariant, measured.invariant);
  next.skill_listing = Math.min(file.ceilings.skill_listing, measured.skill_listing);
  for (const [name, skill] of Object.entries(measured.skills)) {
    const old = file.ceilings.skills[name];
    next.skills[name] = old ? { body: Math.min(old.body, skill.body), linked: Math.min(old.linked, skill.linked) } : skill;
  }
  for (const name of Object.keys(next.skills)) if (!(name in measured.skills)) delete next.skills[name];
  file.ceilings = next;
  writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`);
}
