import { resolve } from "node:path";
import { classifyReadPath, parseLedger } from "./parse.js";
import type { LedgerEvent } from "./types.js";

export interface SkillUsage {
  /** Conversations that read SKILL.md or any file under the skill directory. */
  conversations: number;
  /** Mean tokens of the distinct skill files read, over the conversations that loaded the skill. */
  mean_resident_tokens: number;
}

export interface UsageReport {
  conversations: number;
  excluded_conversations: number;
  skills: Record<string, SkillUsage>;
  /** Plugin references outside any skill directory (references/, rules/). */
  shared_references: Record<string, number>;
  malformed_lines: number;
}

export interface UsageOptions {
  pluginRoot: string | null;
  /** Workspace roots that are not consumer projects (for example this repository). */
  excludeWorkspaces: string[];
  /** Estimated tokens for a plugin-relative file; unknown files count 0. */
  fileTokens: (rel: string) => number;
}

const SKILL_FILE_RE = /^skills\/([^/]+)\//;

function skillOfFile(rel: string): string | null {
  return SKILL_FILE_RE.exec(rel)?.[1] ?? null;
}

export function summarizeUsage(files: { path: string; text: string }[], options: UsageOptions): UsageReport {
  const excluded = new Set(options.excludeWorkspaces.map((root) => resolve(root)));
  const report: UsageReport = {
    conversations: 0,
    excluded_conversations: 0,
    skills: {},
    shared_references: {},
    malformed_lines: 0,
  };
  const tokenSums: Record<string, number> = {};
  const entry = (name: string): SkillUsage =>
    (report.skills[name] ??= { conversations: 0, mean_resident_tokens: 0 });

  for (const file of files) {
    const { events, malformed } = parseLedger(file.text);
    report.malformed_lines += malformed;
    if (events.length === 0) continue;
    const workspaceRoot = events[0]?.workspace_root ?? "";
    if (excluded.has(resolve(workspaceRoot))) {
      report.excluded_conversations += 1;
      continue;
    }
    report.conversations += 1;
    const start = events.find((e): e is Extract<LedgerEvent, { event: "session_start" }> => e.event === "session_start");
    const pluginRoot = start?.plugin_root ?? options.pluginRoot;
    const loaded = new Map<string, Set<string>>();
    const shared = new Set<string>();
    for (const event of events) {
      if (event.event !== "tool" || event.tool_name !== "Read" || !event.path) continue;
      const read = classifyReadPath(event.path, { pluginRoot, workspaceRoot });
      let rel: string | null = null;
      if (read.kind === "skill" && read.origin === "plugin") rel = `skills/${read.name}/SKILL.md`;
      else if (read.kind === "reference") rel = read.rel;
      if (!rel) continue;
      const owner = skillOfFile(rel);
      if (owner) {
        if (!loaded.has(owner)) loaded.set(owner, new Set());
        loaded.get(owner)!.add(rel);
      } else {
        shared.add(rel);
      }
    }
    for (const [name, rels] of loaded) {
      entry(name).conversations += 1;
      let tokens = 0;
      for (const rel of rels) tokens += options.fileTokens(rel);
      tokenSums[name] = (tokenSums[name] ?? 0) + tokens;
    }
    for (const rel of shared) report.shared_references[rel] = (report.shared_references[rel] ?? 0) + 1;
  }
  for (const [name, usage] of Object.entries(report.skills)) {
    usage.mean_resident_tokens = usage.conversations === 0 ? 0 : Math.round((tokenSums[name] ?? 0) / usage.conversations);
  }
  return report;
}

export function formatUsage(report: UsageReport, allSkills: string[]): string {
  const names = [...new Set([...allSkills, ...Object.keys(report.skills)])].sort();
  const rows = names.map((name) => {
    const u = report.skills[name] ?? { conversations: 0, mean_resident_tokens: 0 };
    return { name, ...u };
  });
  rows.sort((a, b) => b.conversations - a.conversations || a.name.localeCompare(b.name));
  const never = rows.filter((r) => r.conversations === 0).map((r) => r.name);
  const shared = Object.entries(report.shared_references).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return [
    "# Ledger usage",
    "",
    `- consumer conversations: ${report.conversations} (excluded non-consumer: ${report.excluded_conversations})`,
    `- malformed lines: ${report.malformed_lines}`,
    "",
    "Limits: loads are counted from Read events, so a skill a host injects without a file read is undercounted. A manual slash command cannot be told apart from an automatic load: the only Cursor hook that exposes the submitted prompt (beforeSubmitPrompt) can block a prompt, and Methodrail hooks stay observational. Tokens are estimated at 4 characters each from the current plugin files.",
    "",
    "| skill | conversations | mean resident tokens |",
    "| --- | ---: | ---: |",
    ...rows.map((r) => `| ${r.name} | ${r.conversations} | ${r.mean_resident_tokens} |`),
    "",
    `Never loaded (${never.length}): ${never.join(", ") || "none"}`,
    "",
    "### Shared references",
    "",
    ...(shared.length === 0 ? ["_none_"] : ["| file | conversations |", "| --- | ---: |", ...shared.map(([f, n]) => `| ${f} | ${n} |`)]),
    "",
  ].join("\n");
}
