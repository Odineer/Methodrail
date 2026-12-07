import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function json(path: string): unknown {
  return JSON.parse(readFileSync(join(root, path), "utf8"));
}

test("every version field in the repository reads the same version", () => {
  const pkg = json("package.json") as { version: string };
  const claudeMarket = json(".claude-plugin/marketplace.json") as { plugins: { version: string }[] };
  const market = json("marketplace.json") as { plugins: { version: string }[] };
  const fields: Record<string, string | undefined> = {
    "package.json": pkg.version,
    ".cursor-plugin/plugin.json": (json(".cursor-plugin/plugin.json") as { version: string }).version,
    ".claude-plugin/plugin.json": (json(".claude-plugin/plugin.json") as { version: string }).version,
    ".claude-plugin/marketplace.json": claudeMarket.plugins[0]?.version,
    ".zcode-plugin/plugin.json": (json(".zcode-plugin/plugin.json") as { version: string }).version,
    ".kimi-plugin/plugin.json": (json(".kimi-plugin/plugin.json") as { version: string }).version,
    "marketplace.json": market.plugins[0]?.version,
  };
  for (const [file, version] of Object.entries(fields)) assert.equal(version, pkg.version, file);
});

test("the newest changelog entry names the package version", () => {
  const pkg = json("package.json") as { version: string };
  const first = /^## (\d+\.\d+\.\d+)\b/m.exec(readFileSync(join(root, "CHANGELOG.md"), "utf8"))?.[1];
  assert.equal(first, pkg.version);
});
