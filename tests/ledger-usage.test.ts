import assert from "node:assert/strict";
import test from "node:test";
import { formatUsage, summarizeUsage } from "../src/ledger/usage.js";
import type { LedgerEvent } from "../src/ledger/types.js";

const base = { v: 1 as const, ts: "2026-12-01T00:00:00Z" };
const lines = (events: LedgerEvent[]) => events.map((event) => JSON.stringify(event)).join("\n");

function conversation(id: string, workspace: string, reads: string[]): LedgerEvent[] {
  const b = { ...base, conversation_id: id, workspace_root: workspace };
  return [
    { ...b, event: "session_start", session_id: id, plugin_root: "/plug" },
    ...reads.map((path) => ({ ...b, event: "tool" as const, tool_name: "Read", path })),
  ];
}

const options = {
  pluginRoot: "/plug",
  excludeWorkspaces: ["/plug"],
  fileTokens: (rel: string) => (rel.endsWith("SKILL.md") ? 100 : 40),
};

test("usage counts conversations per skill and resident tokens", () => {
  const report = summarizeUsage(
    [
      { path: "a", text: lines(conversation("a", "/consumer", ["/plug/skills/how/SKILL.md", "/plug/skills/how/references/x.md", "/plug/references/rigor.md"])) },
      { path: "b", text: lines(conversation("b", "/consumer", ["/plug/skills/how/SKILL.md"])) },
      { path: "c", text: lines(conversation("c", "/plug", ["/plug/skills/how/SKILL.md"])) },
    ],
    options,
  );
  assert.equal(report.conversations, 2);
  assert.equal(report.excluded_conversations, 1);
  assert.equal(report.skills.how?.conversations, 2);
  assert.equal(report.skills.how?.mean_resident_tokens, 120);
  assert.deepEqual(report.shared_references, { "references/rigor.md": 1 });
  assert.match(formatUsage(report, ["how", "tdd"]), /Never loaded \(1\): tdd/);
});

test("project-origin skills are not counted as Methodrail skills", () => {
  const events = conversation("p", "/consumer", ["/consumer/.cursor/skills/verify/SKILL.md"]);
  const report = summarizeUsage([{ path: "p", text: lines(events) }], options);
  assert.deepEqual(report.skills, {});
});

