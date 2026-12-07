// Naming rules for shipped skills (canonical text:
// skills/writing-for-agents/SKILL-MECHANICS.md, "Naming rules"). The checkable
// rules live here so validation and its tests share one definition.

export const MAX_SKILL_NAME_LENGTH = 20;
export const MAX_MODEL_DESCRIPTION_LENGTH = 300;

/** The `methodrail-` prefix is allowed only with a recorded reason. */
export const METHODRAIL_PREFIX_ALLOWLIST: Readonly<Record<string, string>> = {
  "methodrail-init": "operates on Methodrail itself; Claude Code ships /init",
  "methodrail-review": "Cursor reserves the plain name review",
};

/** Names over the length limit by recorded decision. New names stay at the limit or below. */
export const GRANDFATHERED_LONG_NAMES: Readonly<Record<string, string>> = {
  "create-verification-skill": "verification family, pre-v0.11 name",
  "maintain-verification-skill": "verification family, pre-v0.11 name",
  "create-formal-verification-skill": "verification family, pre-v0.11 name",
  "maintain-formal-verification-skill": "verification family, pre-v0.11 name",
  "refresh-model-routing": "pre-v0.11 name, 21 characters",
};

/** Words a description may lead with instead of a name token. */
const INTENT_ALIASES: Readonly<Record<string, readonly string[]>> = {
  tdd: ["tdd", "test-driven"],
};

export interface HostFirstPartyNames {
  /** Observed first-party skill names on that host. */
  names: readonly string[];
  /** A namespaced host (Claude Code) keeps a plugin skill reachable by its prefixed form. */
  namespaced: boolean;
  /** How the names were established. */
  source: string;
}

export const HOST_FIRST_PARTY_SKILLS: Readonly<Record<string, HostFirstPartyNames>> = {
  cursor: {
    names: ["review"],
    namespaced: false,
    source: "observed: Bugbot/Security dispatcher shadows a plugin skill named review",
  },
  "claude-code": {
    names: ["simplify", "code-review", "init", "security-review", "loop", "schedule", "run", "steward"],
    namespaced: true,
    source: "observed in a Claude Code session skill list; plugin skills appear as methodrail:<name>",
  },
};

/** Names a non-namespaced host reserves. A shipped skill with one of these is unreachable there. */
export const RESERVED_ON_UNNAMESPACED_HOSTS: ReadonlySet<string> = new Set(
  Object.values(HOST_FIRST_PARTY_SKILLS)
    .filter((host) => !host.namespaced)
    .flatMap((host) => [...host.names]),
);

export function reservedOnNamespacedHosts(): { host: string; name: string }[] {
  return Object.entries(HOST_FIRST_PARTY_SKILLS)
    .filter(([, host]) => host.namespaced)
    .flatMap(([host, entry]) => entry.names.map((name) => ({ host, name })));
}

export function nameIssues(name: string): string[] {
  const problems: string[] = [];
  if (name.startsWith("methodrail-") && !(name in METHODRAIL_PREFIX_ALLOWLIST)) {
    problems.push(
      `Skill name "${name}" uses the methodrail- prefix without a recorded reason; rely on host namespacing, or add it to METHODRAIL_PREFIX_ALLOWLIST with the reason`,
    );
  }
  if (name.length > MAX_SKILL_NAME_LENGTH && !(name in GRANDFATHERED_LONG_NAMES)) {
    problems.push(`Skill name "${name}" is longer than ${MAX_SKILL_NAME_LENGTH} characters`);
  }
  return problems;
}

/** First clause of a description: up to the first sentence end, colon, or semicolon. */
function firstClause(description: string): string {
  return description.split(/[.:;]|\s[-–—]\s/, 1)[0] ?? description;
}

/** A model-invocable description starts with the skill's intent word, or names it in the first clause. */
export function descriptionIntentIssue(name: string, description: string): string | null {
  const clause = firstClause(description).toLowerCase();
  const tokens = [...name.split("-"), ...(INTENT_ALIASES[name] ?? [])].filter((token) => token.length >= 3);
  const matches = (token: string) => new RegExp(`(^|[^a-z])${token.slice(0, Math.max(3, token.length - 3))}`).test(clause);
  return tokens.some(matches)
    ? null
    : `Model-invocable description must lead with the intent word "${name}" (or a word of it) in its first clause`;
}

export function descriptionLengthIssue(description: string): string | null {
  return description.length > MAX_MODEL_DESCRIPTION_LENGTH
    ? `Model-invocable description must be at most ${MAX_MODEL_DESCRIPTION_LENGTH} characters (found ${description.length})`
    : null;
}

function proseSpans(body: string): [number, number][] {
  const spans: [number, number][] = [];
  let pos = 0;
  let fenced = false;
  for (const line of body.split("\n")) {
    const length = line.length + 1;
    if (/^\s*```/.test(line)) fenced = !fenced;
    else if (!fenced && !line.startsWith("#")) spans.push([pos, pos + length]);
    pos += length;
  }
  return spans;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * The first prose mention of another shipped skill is a relative link to its
 * SKILL.md, so an agent on any host can open it. A mention is a backticked
 * name, a slash form, or a link to that skill. Fenced blocks and headings are
 * not prose.
 */
export function firstMentionIssues(skill: string, body: string, names: readonly string[]): string[] {
  const spans = proseSpans(body);
  const inProse = (index: number) => spans.some(([start, end]) => index >= start && index < end);
  const problems: string[] = [];
  for (const other of names) {
    if (other === skill) continue;
    const name = escapeRegExp(other);
    const mention = new RegExp(
      `(\\[[^\\]]*\\]\\((?:\\.\\./)+${name}/SKILL\\.md[^)]*\\))|\`/?${name}\`|(?<=^|[\\s("'])/${name}(?![\\w\\-/])`,
      "g",
    );
    for (const match of body.matchAll(mention)) {
      if (!inProse(match.index ?? 0)) continue;
      if (match[1] === undefined) {
        problems.push(`First mention of skill "${other}" must be a relative link: [${other}](../${other}/SKILL.md)`);
      }
      break;
    }
  }
  return problems;
}

/**
 * A retired skill name in shipped skill text sends the agent to a skill that no
 * longer exists, or, on Claude Code, to a bundled skill of the same name
 * (`code-review`). Flags skill-mention forms (backticked, slash, or a link to
 * its SKILL.md) anywhere, and bare hyphenated names, which are not English words.
 * A file name such as `runtime-forensics.md` is not a skill mention.
 */
export function retiredNameIssues(text: string, retired: Readonly<Record<string, string>>): string[] {
  const problems: string[] = [];
  for (const [old, owner] of Object.entries(retired)) {
    const name = escapeRegExp(old);
    const forms = [
      `\`/?${name}\``,
      `(?:\\.\\./)+${name}/SKILL\\.md`,
      `(?<=^|[\\s("'])/${name}(?![\\w\\-/])`,
      ...(old.includes("-") ? [`(?<![\\w\\-/.])${name}(?![\\w\\-]|\\.\\w)`] : []),
    ];
    if (new RegExp(forms.join("|")).test(text)) {
      problems.push(`Retired skill name "${old}" is still named; use "${owner}"`);
    }
  }
  return problems;
}
