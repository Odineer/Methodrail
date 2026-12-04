import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

test("Kimi Code plugin manifest uses the shared skills tree and the projected invariant", () => {
  const plugin = JSON.parse(readFileSync(join(root, ".kimi-plugin", "plugin.json"), "utf8")) as Record<
    string,
    unknown
  >;
  const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
  assert.equal(plugin.name, "methodrail");
  assert.equal(plugin.version, packageJson.version);
  assert.equal(plugin.skills, "./skills/");
  assert.equal(plugin.systemPromptPath, "./adapters/kimi/AGENTS.md");
  // systemPromptPath replaces the session hook on this host; commands would
  // duplicate the skills under a second entry point.
  for (const key of ["hooks", "commands", "agents", "mcpServers", "sessionStart"]) {
    assert.equal(plugin[key], undefined, key);
  }
});

test("Kimi projection carries the namespace note and no Kilo-style guard list", () => {
  const projection = readFileSync(join(root, "adapters/kimi", "AGENTS.md"), "utf8");
  assert.match(projection, /Use Methodrail proportionally/);
  assert.match(projection, /descriptions match the task/);
  assert.match(projection, /`methodrail:<name>`/);
  assert.match(projection, /\/skill:methodrail:<name>/);
  // Kimi Code reads disable-model-invocation and when_to_use from frontmatter,
  // so the explicit guard stays there and the projection must not restate the
  // skill list the way the Kilo Code projection does.
  assert.doesNotMatch(projection, /Load these Methodrail skills only when/);
});
