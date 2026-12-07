# Host capabilities

Imported skills should degrade when a host lacks an optional facility. Do not pretend an unavailable capability exists.

## Portable

Methodology that needs only read/write, search, and command execution. Usable in Cursor, Claude Code, Codex, Z Code, Kilo Code, Kimi Code, and other Agent Skills hosts.

## Optional facilities

When a skill mentions parallel work, independent review, or live driving, use what the host actually provides:

| Facility | If available | If missing |
|---|---|---|
| Subagents / Task | Partition independent slices; keep the parent as synthesizer | Do the slices sequentially in this context |
| Multi-model | Prefer diverse model families for arena, interrogate, and critique | Use independent agent contexts if possible; otherwise state the limitation |
| Cloud / remote workers | Use for swarm coverage that does not need the local checkout | Use local subagents or sequential slices |
| Browser / CDP | Drive UI paths and capture rendered evidence | Use API/CLI/headless harnesses the repo already has; record the gap |
| Runtime tools | Instrument, profile, and observe live processes | Stay at source + tests; do not invent runtime evidence |
| MCP servers | Query the mapped evidence category | Document the category as unsearched; do not invent findings |
| Issue tracker CLI | Publish specs/tickets when the project already uses that tracker | Fall back to project-local markdown |

## Model roles

When a skill names a role, resolve the tier and host binding through [model routing](model-routing.md). Project policy lives at `.methodrail/MODELS.yaml` when init or `/refresh-model-routing` created it. With no project policy, use the host's native parent routing or its documented default.

`auto`, `inherit`, and an omitted `model` argument are different controls. `auto` is parent routing, not a subagent argument. `inherit` follows the parent. Omitting `model` follows that tool's documented default.

If `~/.cursor/rules/pstack-models.mdc` exists and defines the role, that line overrides the project tier binding on Cursor. Methodrail does not ship that file and does not require it. Ignore it on Z Code; its slugs are Cursor model ids.

| Role |
|---|
| `arena runners` |
| `arena cross-judge` |
| `architect runners` |
| `how explorer` |
| `how explainer` |
| `why investigators` |
| `why synthesizer` |
| `interrogate reviewers` |
| `reflect judgment` |
| `reflect divergent` |
| `reflect synthesizer` |
| `reflect tooling` |
| `swarm workers` |
| `hillclimb` |
| `perf-issue` |

On an unavailable model, use the tier's prevalidated fallback once, then omit `model`. Do not guess a nearby slug. Do not retry billing or authentication failures. Report a material substitution. If the host cannot choose models, omit `model` and continue. Suggest `/refresh-model-routing` when a binding needs repair. Routine work does not browse model catalogs.

## Z Code

Z Code loads `skills/*/SKILL.md` from this plugin or from skill roots under `~/.zcode/skills/`, `~/.agents/skills/`, workspace `.zcode/skills/`, and workspace `.agents/skills/`. Discovering the same skill through two roots yields duplicate entries, and discovery order decides which same-named copy loads. Install from one root only. Its instruction files are workspace `AGENTS.md` and `~/.zcode/AGENTS.md`. The plugin session hook injects the family invariant. Substitutions follow the same idea as [pstack-claude](https://github.com/michael-denyer/pstack-claude): one workflow, host-native tools.

| Cursor | Z Code |
| --- | --- |
| Task tool, cloud agents | Built-in subagents, or do the slice in this context. A subagent cannot spawn another. |
| AskQuestion | Ask in the conversation. |
| Browser / CDP | Repository CLI, tests, or headless harness. Record the gap. |
| Model ids and `~/.cursor/rules/pstack-models.mdc` | Ignore them. Use `inherit`, a Z Code model id, or omit `model`. |
| `disable-model-invocation` | Ignored. `when_to_use` carries the same guard — `Explicit request only` for explicit skills — and Z Code presents it to the model. Model-invoked skills declare no `when_to_use`; Z Code reads their description (conformance-tested only; no live Z Code check). |
| Session ledger | Cursor hook only (`hooks/cursor.json`). |
| Session transcript | Native `ListSessions` / `ReadSession` tools; read-only SQLite fallback (see below). |

### Z Code session transcripts

Prefer the native session tools when the build provides them: `ListSessions` to find the session for a workspace, `ReadSession` to read its history. They are safe on a live session. The SQLite path below is the fallback when those tools are absent.

Z Code persists full session transcripts in `~/.zcode/cli/db/db.sqlite`. Candidate sessions for a workspace: `select id from session where directory = '<absolute workspace path>' order by time_updated desc`. Several sessions can share one directory, and a concurrent session can be newer; take the newest whose first user text is this conversation's opening prompt, not blindly `limit 1`. Turns are `message` rows for that `session_id` in `sequence` order; the role is `json_extract(message.data, '$.role')` (user/assistant — there is no role column). Content blocks are `part` rows joined on `message_id`, ordered by `message.sequence, part.sequence` (`part.sequence` restarts within each message). The type is `json_extract(part.data, '$.type')`: `text` and `reasoning` carry their text in `data.text`; `tool` carries the tool name and full input and output in `data.state`; `step-start` and `step-finish` are boundary rows with no content. Query read-only (`sqlite3 'file:<path>?mode=ro'` …); never write the database while a session is live. Do not use `~/.zcode/cli/rollout/*.jsonl` as a transcript; those model-io files are partial debug captures.

## Claude Code

Claude Code loads this repository as a plugin through `.claude-plugin/plugin.json` (default `skills/` tree and `hooks/hooks.json`), or from symlinked skill directories under `~/.claude/skills/` or project `.claude/skills/`. Install from one surface only. Plugin skills are namespaced `methodrail:<name>`. The plugin session hook injects the projected invariant from `adapters/claude/CLAUDE.md`. A symlink install pastes that block into `CLAUDE.md` instead.

| Cursor | Claude Code |
| --- | --- |
| Task tool, cloud agents | Agent tool subagents. `isolation: "worktree"` supplies the isolated writable workspace that [swarm implementation slices](../skills/swarm/SKILL.md#implementation-slices) require; without it, run the slices locally. |
| AskQuestion | AskUserQuestion when the session offers it; otherwise ask in the conversation. |
| Browser / CDP | Browser tools only when the session provides them. Otherwise use the repository CLI, tests, or headless harness, and record the gap. |
| Model ids and `~/.cursor/rules/pstack-models.mdc` | Ignore them. Use Claude aliases per [model routing](model-routing.md), `inherit`, or omit `model`. |
| `disable-model-invocation` | Enforced. The skill leaves Claude's listing and the Skill tool refuses it. A parent skill whose procedure names an explicit skill reads `../<name>/SKILL.md` from its own base directory ([parent composition](../skills/writing-for-agents/SKILL-MECHANICS.md#parent-composition)). |
| Skill names | Claude Code bundles `simplify` and `methodrail-review`. Under the plugin, bare names reach Claude Code's skills and Methodrail's are `methodrail:simplify` and `methodrail:methodrail-review`. A symlink install shadows the bundled skills instead. |
| Skill-local scripts | Resolve from the skill directory (`${CLAUDE_SKILL_DIR}`), not the project root. |
| Session ledger | Cursor hook only (`hooks/cursor.json`). |

Symlinked skills resolve shared links such as `../../references/<file>` next to the skill root. Link every skill, plus `references/` and `templates/`, into the same parent as the `skills/` root; a partial set breaks workflow composition and those links. The plugin install keeps that layout without extra links.

## Kilo Code

Kilo Code (the 7.x extension and the Kilo CLI it bundles) loads symlinked skill directories from `~/.kilo/skills/` or project `.kilo/skills/`. It also scans `.agents/skills/` and `.claude/skills/` at project and user level, so install into one root only. There is no plugin bundle and no shell hook; the projected rule `adapters/kilo/methodrail.md` goes in `~/.kilo/rules/` or `.kilo/rules/`. Instruction files are the first of `AGENTS.md`, `CLAUDE.md`, or `CONTEXT.md`, plus every rules-folder file. See [the Kilo adapter](../adapters/kilo/README.md).

| Cursor | Kilo Code |
| --- | --- |
| Task tool, cloud agents | The `task` tool with built-in `general` and `explore` subagents. A subagent cannot ask the user. Without it, do the slice in this context. |
| AskQuestion | The `question` tool when the client offers it; otherwise ask in the conversation. |
| Browser / CDP | Repository CLI, tests, or headless harness. Record the gap. |
| Model ids and `~/.cursor/rules/pstack-models.mdc` | Ignore them. Use the agent's configured model or omit `model`. |
| `disable-model-invocation` | Ignored, and so is `when_to_use`; Kilo reads only `name` and `description`. The projected rule lists every explicit skill and carries the guard. |
| Skill names | Every skill is also `/<name>`. A name that collides with a Kilo command becomes `/<name>:skill`. |
| Shared files | Reading `../../references/<file>` outside the project asks for `external_directory` permission. |
| Session ledger | Cursor hook only (`hooks/cursor.json`). |

## Kimi Code

Kimi Code loads `skills/` from this plugin through `.kimi-plugin/plugin.json`; plugin skills are qualified `methodrail:<name>` and invoked `/skill:methodrail:<name>`. The manifest's `systemPromptPath` injects the projected family invariant, so there is no session hook on this host. A skills-only install symlinks into `~/.kimi-code/skills/` or project `.kimi-code/skills/`; Kimi Code also scans the shared `~/.agents/skills/` and `.agents/skills/` roots, so install from one root only. Its instruction files are workspace `AGENTS.md`, `.kimi-code/AGENTS.md`, `$KIMI_CODE_HOME/AGENTS.md`, and `~/.agents/AGENTS.md`. See [the Kimi Code adapter](../adapters/kimi/README.md).

| Cursor | Kimi Code |
| --- | --- |
| Task tool, cloud agents | Built-in `coder` / `explore` / `plan` sub-agents or custom agents; built-in sub-agents cannot dispatch further sub-agents. Without them, do the slice in this context. |
| AskQuestion | Ask in the conversation. |
| Browser / CDP | Repository CLI, tests, or headless harness. Record the gap. |
| Model ids and `~/.cursor/rules/pstack-models.mdc` | Ignore them. Agent files ignore a `model` field; the session model comes from `config.toml` or `/model`. Omit `model`. |
| `disable-model-invocation` | Enforced (Kimi Code spells it `disableModelInvocation` and accepts the hyphenated form). `when_to_use` is also read, so both guards reach the model. |
| Skill names | Plugin skills are qualified `methodrail:<name>` and run through `/skill:methodrail:<name>`; a bare name never resolves to a plugin skill. |
| Session ledger | Cursor hook only (`hooks/cursor.json`). |

## Reserved skill names

First-party skill names a shipped Methodrail skill must not take, kept in `src/skill-naming.ts` and checked by `npm run validate`.

| Host | Namespaced | Observed first-party names | Rule |
|---|---|---|---|
| Cursor | no | `review` | A shipped skill with the name fails validation. |
| Claude Code | yes (`methodrail:<name>`) | `simplify`, `code-review`, `init`, `security-review`, `loop`, `schedule`, `run`, `steward` | A shipped skill with the name needs the `/methodrail:<name>` form in `docs/install.md`. Only `simplify` collides today. |

`debug` and `measure` are not in the Claude Code list observed in a live session. They are not verified against Cursor's first-party list: if Cursor reserves either, rename the skill.

## Cursor

Cursor ships first-party skills under reserved names (observed: `review`, its Bugbot/Security dispatcher). A plugin skill with the same name is shadowed and unreachable by that slash name, so shipped skill names must avoid host first-party names — hence `methodrail-review`, not `review`. Validation rejects the observed reserved names.

## Control planes

Methodrail's control plane is the native host plus Methodrail workflow entry skills. Do not load `poteto-mode`, `ask-matt`, `using-superpowers`, or other global routers.
