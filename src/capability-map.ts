import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface CapabilityRow {
  capability: string;
  owner: string;
  /** `core` or `extended`; the last column of the map. */
  tier: string;
  cells: string[];
}

/** Parse the capability table in references/capability-map.md. */
export function readCapabilityRows(root: string): CapabilityRow[] {
  const source = readFileSync(join(root, "references", "capability-map.md"), "utf8");
  const rows: CapabilityRow[] = [];
  for (const line of source.split(/\r?\n/)) {
    if (!line.startsWith("|") || /^\|\s*-/.test(line) || /^\|\s*Capability\s*\|/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    const owner = /^`([^`]+)`$/.exec(cells[1] ?? "")?.[1];
    if (!cells[0] || !owner) continue;
    rows.push({ capability: cells[0], owner, tier: cells[cells.length - 1] ?? "", cells });
  }
  return rows;
}

/** Markdown H2 headings of a file, as written without the marker. */
export function h2Anchors(source: string): string[] {
  const out: string[] = [];
  let fenced = false;
  for (const line of source.split(/\r?\n/)) {
    if (/^```/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const match = /^## (.+?)\s*$/.exec(line);
    if (match) out.push(match[1]!);
  }
  return out;
}
