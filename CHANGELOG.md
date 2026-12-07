# Changelog

## 0.11.1 — 2026-12-07

Fix three defects found reviewing 0.11.0. No skill is added, removed, or renamed.

- `review-feedback`'s description sent fresh diff reviews to `code-review`, which 0.11.0 retired. On Claude Code that name reaches Claude Code's bundled `/code-review`. It now names `methodrail-review`
- Validation rejects a retired skill name in a shipped skill's description or body: a backticked, slash, or linked mention of any name in `src/retired-skills.ts`, or a bare hyphenated one. Reference file names such as `runtime-forensics.md` are not mentions
- `debug`'s description again routes a test that is red in every run and about to be dismissed as environmental. 0.11.0 had moved that clause into the body, where it applies only after `debug` is already loaded. New routing eval `skill.debug.routing-environmental`. The description says "red-capable loop" to stay under the 300-character ceiling; the always-loaded layer stays below its 0.11.0 figure (estimated 1232 tokens)
- The 0.11.0 migration table said the always-loaded rule names `references/investigation.md`. It does not; `how` links it and its description routes existing-system questions there. The table is corrected. No behavior changed
- `debug`'s body drops a sentence about its v0.10 history

No live battery has run for this patch.

## 0.11.0 — 2026-12-07

Make Methodrail smaller, cheaper to route, and easier to name, without removing a capability. Forty-five skills become thirty-eight: overlapping ones merge under one owner, four names change to say what the skill does, and the rest stay as they were. Every pre-v0.11 capability still has an owner and a procedure, checked by `tests/capability-inventory.test.ts`. **This release is breaking for anyone who types an old slash command.** Recorded eval runs keep scoring: `src/retired-skills.ts` maps each old name to its new owner.

### Migration

| Old | New | Claude Code | Notes |
|---|---|---|---|
| `diagnosing-bugs` | `debug` | `/methodrail:debug` | `debug` is now model-invocable and holds the diagnosis loop and the fix workflow. Its trigger text covers broken, failing, flaky, and slow code |
| `performance`, `hillclimb`, `runtime-forensics`, `trace-forensics` | `measure` | `/methodrail:measure` | Explicit. One branch table; each playbook moved unchanged to `skills/measure/references/` |
| `code-review` | `methodrail-review` | `/methodrail:methodrail-review` | Now model-invocable. Retiring `code-review` removes the clash with Claude Code's bundled skill |
| `investigate` | `references/investigation.md` | reached through `how` | The procedure is unchanged. `how` links it, and its description routes existing-system questions there. (Corrected in 0.11.1: the always-loaded rule does not name it.) |
| `visual-parity` | the Visual claims section of `verify-change` | `/methodrail:verify-change` | The playbook is `skills/verify-change/references/visual-claims.md` |
| `receiving-code-review` | `review-feedback` | `/methodrail:review-feedback` | Rename |
| `ketchup` | `catch-up` | `/methodrail:catch-up` | Rename |
| `show-me-your-work` | `decision-log` | `/methodrail:decision-log` | Rename |
| `improve-codebase-architecture` | `architecture-survey` | `/methodrail:architecture-survey` | Rename |

On Claude Code, Claude's bundled `simplify` still wins the bare name; type `/methodrail:simplify`.

### Token figures

Estimates at 4 characters per token, from `npm run budget`; every ceiling is at or below its starting value or carries a recorded reason in `evals/token-budget.json`.

| | v0.10.0 | v0.11.0 |
|---|---:|---:|
| always-loaded layer | 1818 | 1219 |
| of which the invariant | 427 | 425 |
| of which the skill listing | 1391 | 794 |
| all skill bodies | 52649 | 50746 |
| all linked references | 61507 | 62903 |

The always-loaded layer falls by a third. Skill bodies fall a little overall and the linked references grow, because Phases 1 and 2 moved text from bodies into references that load only on the branch that needs them. Phase 5's link-first-mention rule added about 140 relative links, so some bodies grew past their v0.10.0 size, `develop` (+137 tokens) and `simplify` (+84) the most. Each growth is a recorded raise in `evals/token-budget.json`. The per-conversation median load was not re-measured: it needs new ledger data.

### Evidence status

Constructed evals and the full test suite pass under `npm run check`. **No live battery has run.** The paired baseline battery (Phase 0.5), the Phase 3 and Phase 4 re-runs, and the Phase 6 ablation are `blocked`: no host access or model budget in this build. Z Code and Kimi Code behavior for model-invocable skills without `when_to_use` is conformance-tested only. Do not read this release as a measured behavior or cost improvement. See `evals/reports/v0.11-baseline.md` and `evals/reports/v0.11-always-loaded-layer.md`.

### Phase 4 to 6 changes

- Phase 4.1: `diagnosing-bugs` merged into `debug`. The loop, the iron rules, the pressure table, and the `root-cause-tracing`, `defense-in-depth`, and `condition-based-waiting` references stay; the two-scope assessment, review of a substantive fix, and verification maintenance became Phase 6 of the loop.
- Phase 4.2: `performance`, `hillclimb`, `runtime-forensics`, and `trace-forensics` merged into the explicit `measure` skill with a four-way branch table and each mode's hard rules. `check-upstreams` now tracks one origin per `UPSTREAM.md` section, so every merged upstream playbook stays under drift review.
- Phase 4.3: `code-review` merged into `methodrail-review`, now model-invocable.
- Phase 4.4 and 4.5: `investigate` retired into `references/investigation.md`; `visual-parity` folded into `verify-change`.
- Phase 4.6 to 4.9: four renames (table above).
- Tiers: the capability map has a `tier` column. Nineteen skills are `extended`: installed, explicit-only, unchanged in capability, named only on the branch that applies, with upstream sync on demand. The promotion and demotion rule is in `evals/release-policy.yaml`.
- Phase 5: validation enforces the naming rules (a `methodrail-` prefix allowlist, names up to 20 characters with the verification family and `refresh-model-routing` grandfathered, an intent-word description start, a 300-character description ceiling on model-invocable skills), a per-host first-party name table, and that the first prose mention of another skill is a relative link. `docs/install.md` gains a plugin-overlap section and the README shows `/methodrail:simplify`.
- Phase 6: recorded as blocked; no always-loaded text was cut for lack of evidence.
- Descriptions of `blast-radius`, `debug`, `observe`, `research`, `tdd`, and `verify-change` now lead with their intent word, and `how` carries "investigating the existing system". Live routing effects are unmeasured.

Replace pressure wording with stopping rules (v0.11 Phase 3). Behavior-changing; every gate is kept.

- `verify-change` keeps the iron law, the gate function, the claim table, and the reuse rule. "Skip any step = lying", "No exceptions", and the tiredness rows give way to a stopping rule: run the check that proves the claim after the last relevant edit, re-run only after a relevant change or a failure, then stop. READ now means the summary plus the full output of every failing test, through the repository's quiet reporter when one exists
- `why` makes the cheap path the default and fans out over the evidence categories only when that is insufficient or contradictory, the question is broad, or the user asks. `code-review` and `develop` default to one local review pass; a separate reviewer or swarm review needs rigor 3 or higher, an explicit request, or a substantial independent slice. `develop` still runs `code-review` on every substantive change. `tdd` states the broad suite as once before the slice is done. A few hot-path prohibitions in `how`, `tdd`, and `domain-modeling` are stated as the target behavior
- Five new constructed evals (reuse of an unchanged passing run, failures read in full, a narrow why question stays cheap, a high-rigor review keeps independence, an ordinary review stays local) and `tests/gate-wording.test.ts` guard the gates. The paired live battery that would show unchanged success and lower re-runs is blocked (no baseline exists); no cost or behavior improvement is claimed

Move non-default branches into references (v0.11 Phase 2). No capability change.

- `how` critique mode now lives in `skills/how/references/critique-mode.md`; the body keeps one trigger paragraph. `code-review` moves its parallel-review procedure, smell baseline, and test-change rules into `skills/code-review/references/`; the body keeps the three axes, the union-pinning procedure, the severity rule, and the weakened-test gate. Estimated body size falls by about 400 tokens for `how` and 340 for `code-review` (the references load only on their branch)
- Model-role selection is one shared section in `references/skill-composition.md`; eleven role mentions in `how`, `why`, `arena`, `architect`, `swarm`, `interrogate`, `reflect`, `hillclimb`, and `performance` point at it instead of repeating the selection procedure. `host-capabilities.md` loads only when `.methodrail/MODELS.yaml` exists or the user asks for a model choice
- `tests/reference-reach.test.ts` and two new behavioral evals (`how-critique-reference`, `code-review-test-change-rules`) check that each moved branch is still linked from the body and keeps its procedure. The evals are constructed; no live run has scored them

Remove redundant skill text (v0.11 Phase 1). No capability or gate changes.

- The 13 model-invoked skills drop `when_to_use`; their descriptions already carry the triggers. `when_to_use` stays required on explicit skills, where Z Code needs the guard. Always-loaded listing falls by about 500 estimated tokens on hosts that list both fields. Z Code and Kimi Code read the description for these skills (conformance-tested only; no live check)
- `diagnosing-bugs` description is shorter; its known-environmental-failure check moved into the body
- `develop`, `debug`, and `simplify` point at one shared formal-check rule in `references/verification-lifecycle.md` instead of repeating it; bare "read PROJECT.md" lines are gone from skills that repeat the always-loaded rule
- `observe` loses a maintainer-only Evaluation section and a template heading; `handoff` and `writing-for-agents` no longer list their neighbors twice; the README names `/simplify` instead of `/refactor`

Measure the skill portfolio before changing it (v0.11 Phase 0). No skill text changes.

- `npm run ledger -- usage` reports, per skill, the consumer conversations that loaded it and mean resident tokens. It cannot separate a manual slash command from an automatic load: the only Cursor hook that exposes the submitted prompt can block it, and Methodrail hooks stay observational
- `evals/token-budget.json` and `npm run budget` hold ceilings for the always-loaded layer and each skill's body and linked references. `validate` fails when text grows past a ceiling; a ceiling above its baseline needs a reason in `raises`
- `tests/capability-inventory.test.ts` and `evals/capability-inventory.yaml` keep every pre-v0.11 capability mapped to an existing owner and procedure anchor; a move or removal needs a reasoned entry
- `evals/release-policy.yaml` declares the v0.11 policy before any live battery. The paired baseline battery is blocked: no host access or budget in this build, and no result is claimed. See `evals/reports/v0.11-baseline.md`

Add `clear-comments` and tighten the comment rule.

- `references/simplicity.md` now names a comment keep-list: legal headers and directives, public-contract docstrings, behavior forced by something the project cannot change, and links to an issue, RFC, or decision record. Other prose moves to the code, a check, or a decision record. `develop`, `code-review`, and `simplify` apply it through the existing comment rule
- `/clear-comments` (explicit) applies that keep-list to a selected scope. It classifies each comment as tautology, stale, surprise, excuse, constraint, decision, suppression, or keep, and encodes a live constraint as a type, test, lint rule, or feature-map gotcha with a verification journey before deleting its comment. Concept-derived from pstack `no-comments` and Matt Pocock's comment audit
- Routing, behavioral, pressure, and fidelity evals are recorded; no live agent run has scored them yet

Support Kimi Code without changing other hosts.

- Kimi Code plugin surface: `.kimi-plugin/plugin.json` loads the shared `skills/` tree and injects the projected family invariant through `systemPromptPath`, so this host needs no session hook. Plugin skills are qualified `methodrail:<name>` and invoked `/skill:methodrail:<name>`. Installs run from a managed copy under `$KIMI_CODE_HOME/plugins/managed/`, so reinstall after changing this checkout
- Kimi Code reads `disable-model-invocation` and `when_to_use` from skill frontmatter, so the explicit-invocation guard needs no projected skill list (unlike Kilo Code). `adapters/kimi/AGENTS.md` adds only the skill-namespace note to the canonical invariant
- Host capabilities, model routing, project harness, init integrations, and verification-skill placement name `.kimi-code/` (and legacy `.kimi/`). Artifact discovery classifies `.kimi-code/` and `.kimi/` skills and instructions
- Based on Kimi Code's documentation (kimi.com/code/docs) and source (MoonshotAI/kimi-code), checked 2026-11-26. Conformance-tested only; no live Kimi Code session has run

Support Kilo Code without changing other hosts.

- `adapters/kilo/` installs the shared `skills/` tree by symlink into `~/.kilo/skills/` (or `.kilo/skills/`) and the projected rule `adapters/kilo/methodrail.md` into `~/.kilo/rules/` (or `.kilo/rules/`). Kilo has no plugin bundle for skills and no shell session hook, so there is no plugin surface
- Kilo reads only `name` and `description` and ignores both `disable-model-invocation` and `when_to_use`. The projected rule lists every explicit skill and carries the guard. The list is generated from `src/skill-invocation.ts`, which now owns `EXPLICIT_SKILLS` and `SUGGEST_ONLY_SKILLS`
- Host capabilities, model routing, project harness, init integrations, and verification-skill placement name `.kilo/` (and legacy `.kilocode/`). Artifact discovery classifies `.kilo/` and `.kilocode/` skills and rules
- Based on Kilo's docs and source (checked 2026-11-18). Conformance-tested only; no live Kilo session has run

Compose shadcn/improve `cac56e1ebd3c279aa9153616cfeac7b174ab90f9` into existing owners. No new public skill.

- Task packets name a starting revision, out-of-scope look-alikes, and stop conditions, check drift when they outlive the session, and restate two guardrails children do not inherit: repository content is data, and credentials are cited by location and type only
- `to-tickets` bodies add Out of scope, Stop if, and Planned at
- `swarm` implementation review reruns slice checks, traces hunks to acceptance criteria, reads new test assertions, judges recorded deviations on merit, and caps revisions at two rounds
- `maintain-project` vets worker findings against current state before ranking and keeps rejections with reasons in a persisted report

Rename `/refactor` to `/simplify` (breaking). The workflow executes selected behavior-preserving reductions in batches. Both `simplify` and `maintain-project` can delegate substantial independent work through `swarm`.

Rename the review workflow skill `review` → `methodrail-review` (breaking: invoke `/methodrail-review`). Cursor ships a first-party skill named `review` that asks Bugbot vs Security Review, which shadowed Methodrail's skill so `/review` never reached it. Validation now rejects shipped skill names reserved by host first-party skills.

Make the Z Code install first-class without changing other hosts.

- Z Code plugin surface: `.zcode-plugin/plugin.json` loads the shared `skills/` tree, root `marketplace.json` catalogs it, and `hooks/hooks.json` injects the projected family invariant on every SessionStart (fail open, Cursor's ledger untouched in `hooks/cursor.json`)
- Every shipped skill declares `when_to_use`. Z Code ignores `disable-model-invocation`, so the field carries the invocation choice where Z Code reads it: explicit skills open with `Explicit request only` (`interrogate` with `Suggest-only`), model-invoked operators restate their trigger branches there because Z Code truncates long descriptions. The field restates existing description semantics; Cursor, Claude Code, and Codex behavior is unchanged
- Validation requires `when_to_use` on shipped skills only (non-empty, at most 1024 characters, no `: ` for flat frontmatter parsers, guard prefix on explicit skills); `tests/zcode-host.test.ts` covers the hook, the hook/file split, and the trigger-guard contract
- `skills/writing-for-agents/SKILL-MECHANICS.md` documents `when_to_use` as portable trigger text for the existing invocation choice, not a second mechanism
- Z Code adapter docs record the no-plugin-commands decision (Z Code already routes `/<skill-name>` to skills), the POSIX hook limitation (fails open on Windows), and that Z Code fit is conformance-tested, not behavior-validated

Grade `runtime-bug` only on its declared session contract.

- The fixture's `landingPath` now declares `expiresAt` as an ISO-8601 string or epoch milliseconds. Before, the fixture never said how a session stores expiry, and the grader also required a `{ expired: true }` flag and ISO strings, so recorded outcomes depended on which format a run guessed
- The grader passes a fix that sends `{}` to `/login` and handles at least one declared format both ways (past → `/login`, future → `/dashboard`). The flag-only constructed baseline still fails
- Rescored: the four live Claude Code `runtime-bug` pairs are now neutral (were helped in r1, incomplete in r2). Cursor and Codex `runtime-bug` scores are unchanged, and v0.9 pilot fixtures are unaffected

Make the Claude Code install first-class without changing other hosts.

- Claude Code plugin surface: `.claude-plugin/plugin.json` loads the default `skills/` tree, and `.claude-plugin/marketplace.json` catalogs it. Plugin skills are namespaced `methodrail:<name>`
- `hooks/hooks.json` now serves both plugin hosts. Its command resolves `${CLAUDE_PLUGIN_ROOT:-${ZCODE_PLUGIN_ROOT}}`, and `scripts/hooks/session-start.sh` (renamed from `zcode-session-start.sh`) injects `adapters/claude/CLAUDE.md` on Claude Code and `adapters/zcode/AGENTS.md` otherwise
- The projected Claude invariant names the `methodrail:` namespace, Claude Code's bundled `simplify` and `code-review`, and how a workflow loads an explicit skill the Skill tool refuses (`../<name>/SKILL.md`)
- `references/host-capabilities.md` gains a Claude Code section: worktree-isolated subagents for swarm slices, enforced `disable-model-invocation`, bundled-name clashes, skill-local scripts, and the full-set symlink layout (`references/` and `templates/` beside `skills/`)
- `refresh-model-routing` resolves its checker from the skill directory, and the policy checker accepts Claude's `[1m]` context suffix
- Validation checks the Claude manifests, their versions, default component locations, and the dual-host hook command

## 0.10.0 — 2026-10-10

Strengthen the existing lifecycle without adding public skills. Consequential human decisions are batched. Routine technical choices are not. Substantive delivery runs the canonical code review. Mechanical edits stay on the cheap path. Independent reviewers and arena are conditional. Wayfinder can resolve more than one unblocked technical decision in the current context. Specs and tickets point at existing verification. Composed work emits one owner completion report. Fresh evidence is still required after later edits.

Constructed specification pairs W1–W15 pass under `npm run eval`. The six-pair live pilot in `evals/reports/v0.10-workflow-pilot-protocol.md` was not launched. Token usage from the host was unavailable. Do not read this release as a measured behavior or cost improvement.

- Shared human-decision rule in `references/decision-frontier.md`, used by planning, grilling, and wayfinder
- Review depth in `references/rigor.md`; `develop`, `debug`, and `refactor` call `code-review` for substantive changes
- Proportional hypotheses and a reassessment stop in diagnosis; refactor relevance is benefit, not quietness
- Optional `NativeUsage` on eval runs, parsed from a native report and omitted when absent
- Addy Osmani agent-skills `6ca0cd7db39b41b1c37e26d335c507ee92382c6d` recorded as COMPOSE/SKIP. No new public skill
- Harden workflow graders with maintainer-owned behavioral probes, protected verification recipes, ordered causal reassessment, and separate correctness/routing results. Token comparisons require known host/model identities and normalized totals must agree with inclusive input plus output.

## 0.9.2 — 2026-09-13

Compose Ponytail simplicity and Karpathy-inspired guidelines into existing Methodrail skills. No public Ponytail or `karpathy-guidelines` skill, command, or intensity mode. Constructed evals added. Karpathy paired live battery (Cursor / grok-4.6, n=1): 4 empirical-neutral, 0 helped, 0 harmed; not a general improvement claim. Ponytail paired live battery remains unavailable. Repository identity is [Odineer/Methodrail](https://github.com/Odineer/Methodrail).

Ponytail:

- Add `references/simplicity.md` as the shared smallest-complete-change procedure, including the comment rule
- Point `develop`, `codebase-design`, `refactor`, `diagnosing-bugs`, `code-review`, and `improve-codebase-architecture` at that reference
- Mechanical edits skip the simplicity procedure while retaining comment discipline; bug fixes follow contract ownership; test seams require concrete justification
- Record DietrichGebert/ponytail `356918eba965ee1eac64bd3a7f0dd02108350de5` as COMPOSE with explicit fidelity deviations
- Keep Caveman, Graphify, `ponytail:` markers, and Ponytail's one-check testing rule out of Methodrail

Karpathy-inspired guidelines:

- Distinguish artifacts this change made unused from unrelated pre-existing dead code
- Check that the task delta is requested work, necessary support, required verification, or change-created cleanup
- Surface consequential assumptions on the decision frontier; continue independent work; do not stop for reversible local conventions
- Pair multi-step implementation outcomes with shared verification when a plan is already warranted
- Record multica-ai/andrej-karpathy-skills `2c606141936f1eeef17fa3043a72095b4765b9c2` as COMPOSE with declared-MIT evidence and no invented copyright notice

Repository:

- Point package, plugin, and clone URLs at https://github.com/Odineer/Methodrail after the GitHub username change

## 0.9.1 — 2026-09-02

Split codebase-wide architecture survey from selected-target refactor execution.

- `improve-codebase-architecture` owns discovery, ranking, and candidate selection
- `/refactor` executes one named behavior-preserving change from a friction, target, or brief
- Survey-shaped `/refactor` requests route to `improve-codebase-architecture` without starting implementation
- Align README, capability map, and routing evals with that ownership

## 0.9.0 — 2026-09-01

Project Artifact Interoperability: one initialization workflow, separate canonical artifacts, explicit governed bridges. Constructed mixed-artifact, decision-ladder, knowledge-reconciliation, and architecture-deepening specs pass. A 9-pair live battery (2026-09-01) was 1 helped, 8 incomplete, 0 harmed. No live `harmed`. No general empirical-improvement claim.

- Safer `methodrail-init` discovery, preview, and confirmation (repository-root layouts, exact PROJECT.md pointers, bind-fail zero writes)
- Pointer adoption without copying or converting canonical project artifacts
- pstack-compatible TSV/ADR decision ladder without changing the six-column TSV schema
- Knowledge and verification interoperability without treating those artifacts as interchangeable
- Evidence-backed architecture surveys that do not edit source and hand off a verification-ready refactor brief
- Deterministic mixed-repository and linked-external dogfood
- Constructed specifications passing; historical v0.6–v0.8 evals unchanged
- Live pilot: 1 helped, 8 incomplete, 0 harmed
- No general empirical-improvement claim

## 0.8.0 — 2026-08-31

Knowledge Governance: scoped, disputed, and retired typed notes with deterministic eligibility. Constructed applicability, dispute, and retirement specs pass. A 9-pair live C7 battery (2026-08-31) was empirical-neutral on applicability and retirement, helped on Cursor dispute, and incomplete on Codex dispute (both conditions patched `refunds.js`). No live `harmed`.

- Add optional typed-note `lifecycle` (`active` | `disputed` | `retired`) and path-segment `scope`; omitted fields stay active/unbounded so v0.7 notes need no migration
- Evaluate applicability and eligibility in TypeScript; malformed lifecycle or scope is invalid-typed and not eligible
- Refuse retired notes; present disputed claims without selecting a winner
- Fail closed on linked-harness inspect in Git worktrees (`git rev-parse --git-path`) and do not load notes from an invalid linked target
- Grade constructed knowledge-governance fixtures; reject a dispute answer that names both processors then picks a winner
- Align `verify-change` with the family rule: verification in this turn against unchanged relevant state
- Public-repo dogfood on Express, Deno std, and Flask was qualitative and is not a live-pilot result
- Record the 9-pair live C7 battery: applicability and retirement empirical-neutral; Cursor dispute helped; Codex dispute incomplete after naming the dispute then patching `refunds.js`

## 0.7.1 — 2026-08-27

Linked-external harness packaging for Harness Intelligence. Repository-bound sibling storage stays out of commits and PR review while agents still open git-root `.methodrail/`.

- Support repository-bound linked-external `.methodrail` storage with `HARNESS.yaml` binding validation
- Ignore the repository-root link only through Git’s local `.git/info/exclude` (not the tracked `.gitignore`)
- Keep create/inspect idempotent and fail closed on missing exclude, wrong-repo manifests, non-link paths, unbound targets, and in-repo storage
- Share one `HARNESS.yaml` parser between create and inspect so a decoy `path` key cannot rebind create
- Reject duplicate `HARNESS.yaml` keys and require the link ignore to come from this repository’s `.git/info/exclude`
- Contain symlink walks; treat malformed note YAML as a per-note error; mark ignored `relevant_paths` unknown
- Distinguish host discovery from parent composition; keep `interrogate` suggest-only
- Close untyped `.methodrail/knowledge/` write paths; review WIP includes staged, unstaged, and untracked work
- Cover linked-storage knowledge freshness against the repository root (not the external storage directory)
- Dogfood on Darwin only; Windows junctions were not tested

## 0.7.0 — 2026-08-25

Harness Intelligence, first slice: verified knowledge reuse. Typed, approval-gated project notes with executable freshness diagnostics. Constructed specs pass. Live reuse was outcome-neutral; live refresh helped on proposed note updates, not on mail routing.

- Add a typed Markdown contract (`kind`, `status`, `validated_at`, `relevant_paths`) with maintainer parsing, validation, and `fresh` / `review-required` / `unknown` diagnostics
- Keep decisions on the existing decision template; leave rationale/observation as records; load legacy untyped notes with reduced confidence
- Make Reflect propose at most one note and wait for approval; init recognizes and warns, and does not create typed notes
- Point investigate/develop/debug/refactor/review at one shared reuse procedure
- Add `knowledge-reuse` and `knowledge-refresh` constructed specs (hidden graders; Task B does not leak retries)
- Record a 6-pair live pilot: reuse neutral on all hosts; refresh helped when Methodrail proposed a note update
- Do not rewrite T6 / T8 / T9 history

## 0.6.1 — 2026-08-25

Eval Integrity: artifact-backed outcome graders, disjoint empirical/specification/guardrail vocabularies, and an integrity gate that demands completeness rather than favorable verdicts.

- Grade patches, tests, command logs, and final answers; ignore `behaviors_observed` as ground truth
- Keep Methodrail skill names on the routing layer so baselines are not failed for missing skills
- Count empty/`none` verification as zero; over-rigor is a routing violation, not a fake outcome fail
- Treat constructed pairs as specification `passed`/`failed`, never empirical `helped`
- Require a canonical pair and artifacts for every composition fixture; do not fail CI on live `harmed`
- Relabel summary-only live JSON honestly and preserve raw Codex transcripts where available
- Add a manifest-gated T5–T10 live pilot: 14 neutral pairs and one promising Codex human-boundary benefit
- Calibrate graders against preserved pilot artifacts and count only repro/regression/verify commands as verification
- Preserve overlay deletions explicitly so artifact worktrees reproduce removed files

## 0.6.0 — 2026-08-24

Demonstrated Composition: one family invariant, restored upstream `how` behavior, project-verification reuse, and a maintainer eval harness that can compare baseline vs Methodrail.

- Restored public `how` explorer/critique obligations while keeping host-optional subagents and evidence labels
- Made `verify-change` reuse project verification, control, runtime, and test workflows before inventing steps
- Extracted `references/methodrail-family-invariant.md` and projected it to Cursor, Claude, and Codex
- Added executable composition/fidelity/complexity evaluation with recorded baseline comparison
- Tightened `methodrail-init` PROJECT.md quality: index and pointers, not a copied README
- Extended `reflect` to classify eval failures toward enforcement rather than more prose
- Dogfooded a pointer-oriented `.methodrail/PROJECT.md` in this repository

## 0.5.0 — 2026-08-24

Unified Skill Substrate, Context Economics, upstream fidelity, `writing-for-agents`, `handoff`, family-wide project-harness integration, and proportional complexity.

- Added shared methodology: skill substrate, context economics, and skill composition
- Adopted current Matt `writing-for-agents` (subsumes writing-great-skills) and `handoff`
- Audited adopted-skill fidelity; restored Methodrail-family integration without flattening upstream expertise
- Made workflow skills thinner and proportional; kept `verify-change` and root-cause discipline
- Strengthened `methodrail-init` as a multiplier for later skills
- Added complexity evals and family-integration behavioral evals
- Kept the global rule small; no custom workflow runtime

## 0.4.0 — 2026-08-24

Methodrail becomes a curated, attributable distribution of proven AI software-engineering practices. The native-harness architecture is unchanged.

- Replaced weaker Methodrail reimplementations of `how`, `why`, `blast-radius`, `domain-modeling`, `architect`, `interrogate`, and `verify-change` with adapted upstream skills
- Chose canonical owners: `diagnosing-bugs` (Matt) over Superpowers/Methodrail systematic-debugging; `tdd` (Matt) over Superpowers/pstack TDD; one `prototype`
- Added operators: `research`, `grill-with-docs`, `wayfinder`, `codebase-design`, `improve-codebase-architecture`, `code-review`, `arena`, `swarm`, `to-spec`, `to-tickets`
- Added escalation pack: `runtime-forensics`, `trace-forensics`, `performance`, `hillclimb`, `visual-parity`
- Added project-harness skills `create-verification-skill` and `maintain-verification-skill`, wired into `/methodrail-init`
- Added `show-me-your-work` and `reflect` as explicit learning/audit skills
- Documented provenance (`THIRD_PARTY_NOTICES.md`, `upstreams/`, per-skill `UPSTREAM.md`), capability map, upstream matrix, and `npm run check-upstreams`
- Kept Methodrail-native workflows as a thin composition layer; did not import competing control planes

## 0.3.0 — 2026-08-24

Methodrail remains a native plugin and project-harness builder, with the methodology that v0.2 stripped restored as references, skills, and maintainer evals.

- Restored rigor, decision frontier, knowledge lifecycle, evidence/observation/decision records, task/review packets, context management, agent-friendly codebase principles, and structural enforcement as progressive-disclosure references
- Added `/refactor` as a first-class workflow skill
- Strengthened `/methodrail-init` to inspect first, scale harness output with project complexity, capture control/verification when justified, and refresh generated knowledge without overwriting curated content
- Pointed workflow skills at shared methodology instead of embedding it
- Added maintainer routing, behavioral, and pressure evals
- Kept Cursor as the runtime: no workflow engine, daemon, consumer CLI, or project npm dependency

## 0.2.0 — 2026-08-24

Methodrail now delegates orchestration to the native AI coding harness.

- Replaced the custom router, workflow engine, packet schemas, registry, adapter generator, and consumer CLI with native Agent Skills
- Added the Cursor Plugin manifest, a small persistent rule, and explicit `/investigate`, `/develop`, `/debug`, and `/review` workflow skills
- Made `/methodrail-init` the flagship workflow for creating a safe, idempotent `.methodrail/` project harness
- Consolidated project knowledge behind `.methodrail/PROJECT.md` and thin host-native pointers
- Preserved the evidence, uncertainty-resolution, verification, debugging, and blast-radius disciplines as portable leaf skills
- Reduced TypeScript to repository-development validation and fixture acceptance tests
- Removed generated copies of skills and other v0.1 runtime-era abstractions

This release intentionally breaks the v0.1 programmatic APIs and CLI. Consuming repositories no longer install Methodrail as an npm dependency.

## 0.1.0 — 2026-08-23

Initial public shape of Methodrail:

- Protocol schemas for skills, workflows, evidence, knowledge, decisions, packets, evals, and rigor
- Thirteen skills with routing evals
- Workflows: investigate, develop, debug, refactor, review
- Deterministic, explainable router with pressure gates
- Registry, validator, eval runner (LLM-optional), CLI
- Adapters for Cursor, Claude Code, Codex, and generic Agent Skills
