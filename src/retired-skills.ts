// Skill names retired or renamed in v0.11, mapped to the skill that owns the
// capability now. Recorded runs keep the names they were captured with; the
// eval loader reads them through this map so historical scores stay valid.
// Never edit a recorded run to relabel it.

export const RETIRED_SKILLS: Readonly<Record<string, string>> = {
  "receiving-code-review": "review-feedback",
  ketchup: "catch-up",
  "show-me-your-work": "decision-log",
  "improve-codebase-architecture": "architecture-survey",
  "code-review": "methodrail-review",
  "diagnosing-bugs": "debug",
  investigate: "how",
  "visual-parity": "verify-change",
  performance: "measure",
  hillclimb: "measure",
  "runtime-forensics": "measure",
  "trace-forensics": "measure",
};

export function canonicalSkill(name: string): string {
  return RETIRED_SKILLS[name] ?? name;
}

export function canonicalSkills(names: string[]): string[] {
  return names.map(canonicalSkill);
}
