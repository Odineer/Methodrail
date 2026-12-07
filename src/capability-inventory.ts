import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { h2Anchors, readCapabilityRows } from "./capability-map.js";

export const INVENTORY_FILE = "evals/capability-inventory.yaml";

interface Procedure {
  file: string;
  anchors: string[];
}

interface InventoryFile {
  capabilities: { capability: string; owner: string; procedures: Procedure[] }[];
  owner_changes?: { capability: string; to: string; reason: string }[];
  capability_renames?: { from: string; to: string; reason: string }[];
  moves?: { file: string; anchor?: string; to_file: string; reason: string }[];
  removed?: { file: string; anchor?: string; reason: string }[];
  anchor_renames?: { file: string; from: string; to: string; reason: string }[];
}

function ownerExists(root: string, owner: string): boolean {
  return existsSync(join(root, "skills", owner, "SKILL.md")) || existsSync(join(root, owner));
}

/**
 * Every capability in the pre-v0.11 inventory must still have a map row, an
 * owner that exists, and every procedure file and anchor must resolve in place
 * or through an explicit, reasoned entry in moves or removed.
 */
export function checkCapabilityInventory(root: string): string[] {
  const path = join(root, INVENTORY_FILE);
  if (!existsSync(path)) return [`${INVENTORY_FILE} is missing`];
  const inventory = parse(readFileSync(path, "utf8")) as InventoryFile;
  const problems: string[] = [];
  const rows = new Map(readCapabilityRows(root).map((row) => [row.capability, row]));
  const renames = new Map((inventory.capability_renames ?? []).map((r) => [r.from, r]));
  const ownerChanges = new Map((inventory.owner_changes ?? []).map((c) => [c.capability, c]));
  const removed = inventory.removed ?? [];
  const moves = inventory.moves ?? [];
  const anchorRenames = inventory.anchor_renames ?? [];

  for (const entry of [...(inventory.capability_renames ?? []), ...ownerChanges.values(), ...removed, ...moves, ...anchorRenames]) {
    if (!entry.reason?.trim()) problems.push(`inventory entry without a reason: ${JSON.stringify(entry)}`);
  }

  const sources = new Map<string, string>();
  const read = (file: string): string | null => {
    if (sources.has(file)) return sources.get(file)!;
    const full = join(root, file);
    if (!existsSync(full)) return null;
    const text = readFileSync(full, "utf8");
    sources.set(file, text);
    return text;
  };

  for (const capability of inventory.capabilities) {
    const currentName = renames.get(capability.capability)?.to ?? capability.capability;
    const row = rows.get(currentName);
    if (!row) {
      problems.push(`capability "${capability.capability}" has no row in references/capability-map.md`);
    } else {
      const owner = ownerChanges.get(capability.capability)?.to ?? capability.owner;
      if (row.owner !== owner) {
        problems.push(`capability "${currentName}" is owned by ${row.owner}, expected ${owner}; record the change in owner_changes`);
      }
      if (!ownerExists(root, row.owner)) problems.push(`capability "${currentName}" owner ${row.owner} does not exist`);
    }
    for (const procedure of capability.procedures) {
      const fileRemoved = removed.some((r) => r.file === procedure.file && r.anchor === undefined);
      if (!fileRemoved) {
        const movedFile = moves.find((m) => m.file === procedure.file && m.anchor === undefined)?.to_file;
        const location = movedFile ?? procedure.file;
        if (read(location) === null) problems.push(`${capability.capability}: procedure file ${procedure.file} is gone (looked at ${location})`);
      }
      for (const anchor of procedure.anchors) {
        if (fileRemoved || removed.some((r) => r.file === procedure.file && r.anchor === anchor)) continue;
        const anchorMove = moves.find((m) => m.file === procedure.file && m.anchor === anchor);
        const fileMove = moves.find((m) => m.file === procedure.file && m.anchor === undefined);
        const location = anchorMove?.to_file ?? fileMove?.to_file ?? procedure.file;
        const text = read(location);
        if (text === null) continue;
        const renamed = anchorRenames.find((r) => r.file === procedure.file && r.from === anchor)?.to ?? anchor;
        if (!h2Anchors(text).includes(renamed)) {
          problems.push(`${capability.capability}: anchor "${anchor}" from ${procedure.file} is not in ${location}`);
        }
      }
    }
  }
  return problems;
}
