# Skill portfolio and token plan

Prepared: 2026-12-07. Status: plan only; decisions D1–D7 recorded; built by a separate agent and released as v0.11.0 (see Builder handoff and Phase 7); implementation has not started.

Sources: the 2026-12-07 skill review, the external landscape and research review, and the token review. All three were based on the working tree at `599dfbb` plus uncommitted upstream-sync edits, and on the session ledger in consumer projects (815 conversations, 2026-09-21 to 2026-12-06).

## Goal

Make Methodrail smaller, cheaper per successful task, and easier to route **without removing any capability**. Each capability in [capability map](../../references/capability-map.md) keeps an owner, a reachable procedure, and the evals that protect its behavior.

## Non-weakening contract

These rules bind every phase. If a change breaks one, it does not ship.

1. **The capability inventory is preserved.** Every capability-map row before the change maps to a row after it, with an owner and a procedure file the owner links. A merge moves a procedure, for example into `references/` under the owner. It never deletes the procedure.
2. **The gates stay intact.** `verify-change` keeps the iron law and the gate function: identify, run, read, verify, then claim. `diagnosing-bugs` (inside `debug` after Phase 4.1) keeps "no fix without a red-capable loop and a falsifiable root-cause claim". `tdd` keeps red before green. `code-review` keeps its three axes and the check for weakened tests. Wording around a gate may change; what the gate requires may not.
3. **Evals carry over.** Routing, behavioral, pressure, and composition evals for a merged skill move to the surviving owner with their expectations unchanged. The routing target may change. An eval is deleted only when a new eval replaces its behavior and the replacement is named in the change.
4. **Removed text must be redundant.** A sentence may be removed only when one of these holds:
   - it duplicates a single source of truth that stays loaded on the same path (for example the always-loaded rule)
   - it moves to a reference file the skill links on the branch that needs it
   - it is a maintainer note inside a runtime body
5. **Behavior changes need behavior evidence.** Phases that change what agents do (Phase 3 and later) must show unchanged pass rates on the constructed evals. Where a live battery is run, they must show no outcome regression in cost per successful task.
6. **Users get a migration path.** For one release, the surviving skill's description or body names each old skill name it absorbs, so agents and old cross-references still resolve. The CHANGELOG migration table gives users each old slash command's new form. An old slash command itself stops working; that is stated, never silent.

## Builder handoff

This plan is built by a separate agent and released as **v0.11.0**. Implement it in the Methodrail checkout, verify each phase independently, and finish with the release in Phase 7. Work through all phases without asking for routine confirmations. Make routine implementation choices yourself within the contracts here. The decisions in [Decisions](#decisions) are settled; do not reopen them.

### Before you start

- The user's working tree held uncommitted upstream-sync edits (29 files under `skills/`, `upstreams/`, `adapters/`, `rules/`, `references/`) when this plan was written. Run `git status`. If those edits or other uncommitted work are still present, stop and ask the user to commit or set them aside. Never discard, stash, or overwrite them yourself.
- This plan file is untracked. Commit it in the first change.
- Run `npm install` and `npm run check` on the starting state and record the result. A red starting state is reported before any phase begins.

### Read before editing

- `.methodrail/PROJECT.md`, `CONTRIBUTING.md`, `docs/family-integration.md`, `docs/upstream-maintenance.md`
- `skills/writing-for-agents/SKILL.md` and `SKILL-MECHANICS.md`
- `references/capability-map.md`, `skill-composition.md`, `skill-authoring.md`, `host-capabilities.md`, `verification-lifecycle.md`, `rigor.md`, `simplicity.md`
- `evals/README.md`, `evals/release-policy.yaml`, `src/validate.ts`, `src/skill-invocation.ts`, `src/ledger/`
- Each skill a phase touches, plus its `UPSTREAM.md` and `evals/`

Historical plans in `docs/internal/` are background. They do not authorize their own branch, commit, or release steps.

### Authorization

| Action | Authorized? |
|---|---|
| Repository edits, tests, validation, evals, disposable fixture runs, `npm run link-plugin` and `npm run doctor` | Yes |
| Live agent battery runs that spend model usage (Phase 0.5, Phase 3 and 4 gates, Phase 6) | Yes, within the batteries this plan defines |
| Feature branches, commits, pushing feature branches, opening PRs to `main` | Yes |
| Merging a PR, pushing to `main`, pushing the `v0.11.0` tag, publishing a GitHub release | Only after the user's explicit go-ahead, given in the builder's own session |
| Editing consuming projects (Crowsnest, FleetSync, …), production systems, or tracker issues | No. Phase 6 reads their harnesses only. |

### Branches and PRs

- One branch and one PR per phase, merged in order: `feat/v0.11-phase-<n>-<slug>`. Phase 4 may split into one PR per merge or rename, when that keeps reviews small.
- Each PR passes `npm run check` and lists:
  - the phase items it covers
  - the non-weakening contract items it touches, with their evidence
  - estimated token changes from the Phase 0 budget report
- Add CHANGELOG entries under `## Unreleased` as each phase lands. The release step turns them into the `0.11.0` entry.
- Use the commit and PR attribution required by your host's instructions.

### Stop conditions

Stop and report instead of working around, when:
- a non-weakening contract item cannot hold for an item; drop that item and record why
- a constructed eval that passed before a change fails after it, and the cause is not an eval-target rename
- a live battery shows harm on a fixture declared `must_not_harm` (see Phase 0.5)
- a host check shows `debug` or `measure` is reserved on a supported host
- the starting state is red, or the user's uncommitted work is present

### Live runs that cannot happen

If live batteries cannot run (no host access, no budget), finish the deterministic and constructed checks, mark the live gates `blocked` in the PR and the CHANGELOG, and continue. Never fabricate a live run. Never claim a token, cost, or behavior improvement from constructed evidence. This matches how v0.10.0 was released.

## Baseline facts this plan acts on

| Area | Finding | Evidence |
|---|---|---|
| Usage | About 15 skills carry almost all use. 21 skills were never loaded in 815 consumer conversations. | Ledger. Skills you invoke by hand may be undercounted, but skills whose procedure requires reading a reference showed zero reference reads. |
| Overlap | Near-duplicate clusters: debug and diagnosing-bugs; code-review and methodrail-review; investigate and its leaf skills; performance, hillclimb, runtime-forensics and trace-forensics | Skill text. External research found similar-sounding skills hurt selection more than library size does. |
| Always-loaded cost | Invariant about 430 tokens. Descriptions of the 13 skills that load on their own about 1,370 tokens, of which about 550 is `when_to_use` repeating the description. | Repo measurement. On Claude Code, a description dropped from the listing budget makes its skill hard to find. |
| Per-conversation load | Median about 2.8k tokens, 90th percentile about 9.8k, re-sent on every later turn | Ledger |
| Repeated text | PROJECT.md boilerplate in 9 skills. The verification-lifecycle and formal-verification paragraph is copied into develop, debug and simplify. Model-role boilerplate is repeated about 10 times. `host-capabilities.md` is read about 46k tokens' worth in aggregate. | Repo and ledger |
| Induced cost | Certainty wording adds redundant re-verification without raising success. Reading full test output dominates observation tokens. Fan-out and separate reviewers multiply cost. | arXiv 2608.01347, 2508.21433, 2602.11988; Anthropic's multi-agent post |
| Naming | `code-review` and `simplify` share names with Claude Code's bundled skills. The README tells users to type `/simplify`. | Skill listing observed in a session |
| Evidence | Live batteries were neutral or inconclusive at n=1–9. Context files written by an LLM, like `PROJECT.md`, measured worst externally. | `evals/reports/`; arXiv 2602.11988 |
| Hygiene | `observe` has an "Evaluation" section in its runtime body. `handoff` and `writing-for-agents` list neighbors twice. The README still says `/refactor`. The `diagnosing-bugs` description is 389 characters. 275 prohibition phrases across 3,416 lines. | Repo |

## Phases

The phases are ordered by risk. Each phase is a separate change with its own `npm run check`. Phases 1 and 2 need no live evidence, because they remove redundancy by construction. Phases 3 and 4 change behavior or structure and need the gates listed under them.

### Phase 0: Measurement and guardrails (no skill text changes)

Purpose: make "smaller and not weaker" checkable before anything is cut.

1. **Usage report.** Extend `npm run ledger` with a `usage` subcommand. Per skill, it reports:
   - the number of conversations that loaded `SKILL.md` or any of its files
   - estimated resident tokens per conversation
   - consumer workspaces only

   Reuse `src/ledger/parse.ts`. Do not count verify skills that belong to a project.
2. **Explicit-invocation signal.** Record slash-command invocations in the ledger hook when the host exposes the prompt or the invoked skill. If it does not, document the limit in the report.
3. **Capability inventory test.** Add `tests/capability-inventory.test.ts`. It snapshots the capability-map rows and, for each owner, the files and anchors of its procedures. A row may change its owner only together with an explicit mapping entry recorded in the test.
4. **Token budget checks** in `src/validate.ts`:
   - the always-loaded total (projected invariant plus model-invocable `description` and `when_to_use`)
   - a per-skill body size and the token size of its linked references

   Record current values as ceilings that may only go down. Fail on growth unless the change raises the ceiling with a stated reason.
5. **Baseline battery.** Run a paired battery on the current HEAD with `evals/runners/setup-pilot-battery.sh`:
   - Tasks: 8–12 realistic tasks sampled from the shapes of Crowsnest and FleetSync work (feature, bug, review, refactor, question).
   - Hosts: Cursor plus one other host.
   - Record: success, cost per successful task, tool calls, test re-runs after green, subagent spawns, and Methodrail tokens loaded.

   This is the reference for Phases 3 and 6. State the n honestly.
6. **Declare the v0.11 release policy before any live run.** Add a dated `v0.11` block to `evals/release-policy.yaml` before the baseline battery starts, and never edit it after seeing results. Its contents:
   - constructed evals must pass
   - live harm on the bug, review, verification-gate, and measurement fixtures blocks the release pending investigation
   - harm means a lower success rate, a weakened verification claim, or a skipped red-capable loop
   - live improvement is not required

Done when: the usage report, inventory test, and budget checks are in `npm run check`, and the baseline battery results are recorded under `evals/reports/`.

### Phase 1: Remove redundant text (no capability or behavior change)

Each item removes text that is duplicated, or moves maintainer prose out of a runtime body.

| # | Change | Est. saving |
|---|---|---|
| 1.1 | Drop `when_to_use` from the 13 model-invocable skills, or reduce it to a non-duplicate trigger clause. Keep it on explicit skills, where Z Code needs the guard. First confirm how Z Code and Kimi treat a model-invocable skill without `when_to_use`; update `SKILL-MECHANICS.md` and the invocation-contract test to match. | ~550 always-loaded tokens per session on Claude Code |
| 1.2 | Shorten the `diagnosing-bugs` description to its triggering cases and move the "known-environmental failure" clause into the body | ~50 always-loaded tokens |
| 1.3 | Remove the "Read `.methodrail/PROJECT.md` if present" lines from the 9 skills that repeat the invariant. Keep the knowledge-reuse pointer only where the skill acts on stored notes. | ~30–60 tokens per load |
| 1.4 | Replace the duplicated verification-lifecycle and formal-verification paragraphs in `develop`, `debug` and `simplify` with one pointer line, plus the decision names each workflow uses. The full rules stay in `references/verification-lifecycle.md` and `formal-verification.md`. | ~250–400 tokens per load |
| 1.5 | Remove maintainer-only content from runtime bodies: the `observe` "Evaluation" section and template headings that change nothing (move routing notes to its evals). Remove the duplicate Neighbors lists in `handoff` and `writing-for-agents`. | ~150 tokens |
| 1.6 | Fix the stale `/refactor` in the README and update the quick-start funnel to reflect actual entry points (Phase 4 finalizes it) | — |

Gate: `npm run check` green with no eval expectation changed. The inventory test is unchanged.

### Phase 2: Move non-default branches into references (no capability change)

Progressive disclosure applied to the two most-loaded bodies. External evidence (SkillJuror) supports actionable reference files.

| # | Change | Est. saving per load |
|---|---|---|
| 2.1 | `how`: move critique mode (independent critics, rubric, lead judgment) into `references/critique-mode.md`. The body keeps one trigger line saying when to load it. | ~600 tokens on about 137 conversations |
| 2.2 | `code-review`: move the parallel-review procedure, the smell baseline, and the test-change rules into reference files the body links at the step that needs them. Keep the three axes, the procedure for pinning the base and union, and the severity rule in the body. | ~900 tokens on about 60 conversations |
| 2.3 | Centralize model-role selection. Replace each skill's "use the `<x>` role in host capabilities and follow its selection procedure, including a rejected slug" sentence with one shared line in `references/skill-composition.md`. Load `host-capabilities.md` only when `.methodrail/MODELS.yaml` exists or the user asks for a model choice. `refresh-model-routing` and `model-routing.md` stay unchanged. | ~2.3k tokens per avoided read, roughly 46k in aggregate in the ledger |

Gate: same as Phase 1. In addition, each moved branch has an eval proving the agent still reaches the reference on that branch. Add a behavioral case for how-critique and code-review-parallel if none exists.

### Phase 3: Wording that cuts induced cost (behavior change, gated)

Targets the larger cost: what skills make agents do. Each item keeps the gate and replaces pressure wording with an explicit stopping rule, as recommended in arXiv 2608.01347.

| # | Change | What is preserved |
|---|---|---|
| 3.1 | `verify-change`: keep the iron law, the gate function, the claim/evidence table, and the reuse rule. Replace certainty and pressure rhetoric ("Skip any step = lying", "No exceptions", "Tired") with a stopping rule: "run the check that proves the claim after the last relevant edit; re-run only after a relevant change or failure; then stop." Change "READ: Full output" to "read the summary and every failure; use the repository's quiet or summary reporter when one exists." | No claim without fresh evidence; a passing check differs from one merely run; agent success reports are never trusted |
| 3.2 | `why`: make the cheap path the default. Fan out over all evidence categories only when the cheap path is insufficient or contradictory, the question is broad, or the user asks. The null-result discipline stays inside the fan-out. | Cited history, labeled inference, explicit gaps |
| 3.3 | `code-review` and `develop`: one local pass is the default review. A separate reviewer or swarm review requires rigor 3 or higher, an explicit request, or a substantial independent slice. `develop` still runs `code-review` on every substantive change. | Mandatory review of substantive work; the three axes |
| 3.4 | `tdd`: keep the focused-test loop. State the broad suite as "once before the slice is claimed done". The existing rule against re-running an unchanged passing check stays. | Red before green; seams; anti-patterns |
| 3.5 | A pass over the prohibition phrasing on the hot path (how, verify-change, tdd, code-review, develop, diagnosing-bugs, domain-modeling): rewrite a prohibition as the positive target behavior only where that keeps the meaning. Hard guardrails stay as prohibitions. | Every guardrail |

Gates:
- All existing pressure evals stay green, in particular `skip-tests`, `weakened-oracle`, `shotgun-fix`, `infer-runtime`, `avoid-growth-with-green-tests`.
- New pressure or behavioral evals:
  - "a green suite with unchanged state is not re-run"
  - "a failing test's output is read in full even under summary-reading guidance"
  - "a narrow why question stays on the cheap path"
  - "a high-rigor review still gets independence"
- A Phase 0 battery re-run shows no drop in success. The expected improvement in re-runs after green and in cost per success is reported, not assumed.

### Phase 4: Consolidate overlapping skills and tier the rest (structural, gated)

Each merge moves procedures under one owner. The capability-map row survives with its new owner, and the inventory test records the mapping.

**Merges, where text overlaps and names compete:**

| # | Merge | Survivor | Where the moved procedure lives |
|---|---|---|---|
| 4.1 | `debug` + `diagnosing-bugs` | `debug`, now model-invocable (`methodrail:debug` on Claude Code). `diagnosing-bugs` retires. | The diagnosis loop stays in the body. The workflow additions from `debug` (two-scope assessment, review of a substantive fix, verification maintenance) become steps. `root-cause-tracing`, `defense-in-depth` and `condition-based-waiting` stay as references. The description takes over `diagnosing-bugs`' triggers, so automatic routing for broken, failing, flaky or slow code is kept. |
| 4.2 | `performance` + `hillclimb` + `runtime-forensics` + `trace-forensics` | A new explicit `measure` skill (`disable-model-invocation: true`). `debug` links it from its perf branch. | Each playbook moves unchanged to `skills/measure/references/{performance,hillclimb,runtime-forensics,trace-forensics}.md`. The body has a four-way branch table (one-off measured fix, iterative optimization against a target, live instrumentation, captured artifact), plus each mode's hard rules: baseline first, one change per iteration, no fix without a cited trace or measurement. `decision-log` (formerly `show-me-your-work`, see 4.8) stays linked from the hillclimb branch. |
| 4.3 | `methodrail-review` + `code-review` | `methodrail-review`, now model-invocable (D3). `code-review` retires, which removes the clash with Claude Code's bundled skill. | The three-axis review is the body. The workflow additions (blast-radius trigger, verification-gap reporting, severity convergence, naming `interrogate`) become a "standalone review" section. |
| 4.4 | `investigate` | Retire the skill; move its procedure into `references/investigation.md`, linked from the always-loaded rule's reading path and from `how` | The evidence-source routing table, the read-only constraint, and the stop-when-answered rule |
| 4.5 | `visual-parity` | Becomes a branch of `verify-change` for visual claims; the playbook moves to its references | Baseline first, diff by image, no tampering with the baseline |

**Renames, following the [naming rules](#naming-rules) (D7):**

A rename changes the directory, the `name` field, the description's leading word, every cross-reference, routing evals (same prompts, new target), `UPSTREAM.md` and `upstreams/*.yaml` (the old name kept as provenance), and the CHANGELOG migration table. Procedure, references, and invocation mode stay as they are.

| # | Current | New | Reason |
|---|---|---|---|
| 4.6 | `receiving-code-review` | `review-feedback` | Its name points at `code-review`, which 4.3 retires. "Address the review feedback" is the user's phrasing. Stays model-invocable and core. |
| 4.7 | `ketchup` | `catch-up` | The pun hides the intent; "catch me up" is the user's phrasing |
| 4.8 | `show-me-your-work` | `decision-log` | Says what it produces: the TSV decision and evidence trail |
| 4.9 | `improve-codebase-architecture` | `architecture-survey` | 29 characters down to 19; "survey" is the role `maintain-project` already calls it in (`survey-only`) |

**Extended tier, for skills that stay intact:**

These skills stay installed, explicit-only, and unchanged in capability: architect, arena, interrogate, swarm, wayfinder, grill-with-docs, prototype, to-spec, to-tickets, create-formal-verification-skill, maintain-formal-verification-skill, refresh-model-routing, decision-log, catch-up, handoff, reflect, architecture-survey, maintain-project, clear-comments.

Tier rules:
1. The capability map gains a `tier` column: `core` or `extended`.
2. Core skill bodies may name an extended skill only on the branch where it applies. Long escalation lists move to the capability map. For example, `develop` currently names about 15 skills.
3. Extended skills get upstream sync on demand, not on every drift report. `check-upstreams` still reports them.
4. Add a promotion and demotion rule to `evals/release-policy.yaml`:
   - A skill moves to `extended` after two releases with zero consumer loads in the usage report.
   - It returns to `core` when loads recur, or when a measured failure needs it on a core path.

Gates:
- the inventory test shows every pre-merge row mapped
- routing evals for merged skills retargeted, with prompts unchanged
- behavioral and pressure evals of merged skills pass against the survivor
- the Kilo projection and the Z Code guard lists regenerated with `npm run project-hosts`
- upstream records (`upstreams/*.yaml`, `UPSTREAM.md`, THIRD_PARTY_NOTICES) updated for moved content
- a Phase 0 battery re-run shows no outcome regression on the bug, review, and investigation tasks

### Phase 5: Host naming and the listing budget

1. Resolve the clashes with Claude Code's bundled skills:
   - `code-review` retires in Phase 4.3.
   - `simplify` keeps its name (D4). `docs/install.md` already documents `/methodrail:simplify`. Add the namespaced form to the README quick-start and to `adapters/claude/README.md` wherever `/simplify` appears.
2. Extend the existing reserved-name validation, which today rejects Cursor's `review`, into a per-host list of first-party names. A shipped skill that collides on a host without namespacing fails validation. On a namespaced host (Claude Code), a collision is a documentation requirement: the install docs must show the namespaced form. Keep the list in `references/host-capabilities.md`. Before Phase 4.1 ships, confirm `debug` and `measure` are not reserved on any supported host.
3. Add a validation ceiling on each model-invocable description (for example 200 characters), so descriptions survive tight listing budgets.
4. **Make the naming rules canonical.** Add the [naming rules](#naming-rules) to `skills/writing-for-agents/SKILL-MECHANICS.md`, with a one-line pointer from CONTRIBUTING. Enforce the checkable rules in `src/validate.ts`:
   - The `methodrail-` prefix is allowed only on an allowlist with a recorded reason: `methodrail-init` (operates on Methodrail; Claude Code ships `/init`) and `methodrail-review` (Cursor reserves `review`).
   - Names stay at 20 characters or less. The four verification-family names are grandfathered by recorded decision.
   - A model-invocable skill's description starts with its intent word, or names it within the first clause.
5. **Link-first-mention rule for agent invocation.** In each skill body, the first mention of another skill is a relative link (`[swarm](../swarm/SKILL.md)`). Later mentions may stay as plain names. Then a parent skill's agent can open an explicit-only skill on any host, including Claude Code, where the Skill tool refuses explicit skills. Today bodies mention explicit skills as plain names 88 times and as links 11 times. Add a validation check that the first mention is a link. The session-hook instruction stays as a fallback.
6. **Document plugin overlap.** In `docs/install.md`, list the skills Methodrail adapts under the same names as pstack and mattpocock/skills (how, why, tdd, blast-radius, arena, swarm, interrogate, architect, grill-with-docs, to-spec, to-tickets, …). Say that Methodrail replaces them, so install one source per name. Claude Code's namespacing keeps both reachable; other hosts may shadow one.

Gate: invocation-contract and host tests green; the new naming and link checks green across all skills; install docs and README updated; migration notes in the CHANGELOG.

### Phase 6: Evidence for the always-loaded layer (experiment before cutting)

The external AGENTS.md study found context files written by an LLM do not help in general and add over 20% cost. This phase measures the layer before changing it.

1. **Ablation battery.** Run the Phase 0 tasks in three configurations:
   - (a) the full harness
   - (b) without `PROJECT.md`
   - (c) with the invariant minimized to its non-standard clauses: the evidence labels, the freshness check, and the PROJECT.md pointer
2. **`methodrail-init` output review.** Check generated `PROJECT.md` files from the Crowsnest, FleetSync, LoaderClient and forang harnesses against the paper's advice. Each line should be a convention, command or non-functional requirement that the README and the environment don't already supply.
3. **Change only on evidence.** Trim invariant clauses or init output only where the ablation shows equal outcome at lower cost. Otherwise record the result and keep the layer.

Gate: the results are published under `evals/reports/`, with an honest note on n and hosts.

### Phase 7: Release v0.11.0

Release the completed plan as **v0.11.0**: a minor version, pre-1.0. Renamed and merged skills are breaking for anyone who types the old slash commands; the CHANGELOG says so.

**7.1 Prepare: release branch `release/v0.11.0`**

1. **Versions.** Set `0.11.0` in all seven version fields and keep them equal:
   - `package.json`
   - `.cursor-plugin/plugin.json`
   - `.claude-plugin/plugin.json`
   - `.claude-plugin/marketplace.json`
   - `.zcode-plugin/plugin.json`
   - `.kimi-plugin/plugin.json`
   - `marketplace.json`

   Run `npm install` so `package-lock.json` follows. The Kimi host test already checks one of these pairs; add a test asserting all seven match.
2. **CHANGELOG.** Rename `## Unreleased` to `## 0.11.0 — <release date>`. It already holds `clear-comments` and Kimi Code support, which were merged but never released; keep them. Add:
   - A one-paragraph summary of the portfolio change.
   - The **migration table**: `diagnosing-bugs` → `debug`; `performance`, `hillclimb`, `runtime-forensics` and `trace-forensics` → `measure`; `code-review` → `methodrail-review`; `investigate` → `references/investigation.md` (reached through `how` and the always-loaded rule); `visual-parity` → the visual branch of `verify-change`; `receiving-code-review` → `review-feedback`; `ketchup` → `catch-up`; `show-me-your-work` → `decision-log`; `improve-codebase-architecture` → `architecture-survey`. Include each one's Claude Code form, such as `/methodrail:debug`.
   - **Token figures** from the Phase 0 budget report, before and after: always-loaded tokens, per-skill bodies, and median per-conversation load, labeled as estimates.
   - **Evidence status**: constructed evals passed; each live battery's n, hosts, and outcome, or `blocked`. The same honesty line as v0.10.0: no claim of improved behavior or cost without a live result showing it.
3. **Docs.**
   - README: quick-start, the Skills section grouped by tier, the key-distinctions block, the Status paragraph, and Claude Code namespaced forms.
   - `docs/install.md`: the plugin-overlap note and the namespaced forms.
   - `references/capability-map.md`, regenerated with the `tier` column.
   - `references/upstream-skill-matrix.md`, `THIRD_PARTY_NOTICES.md`, `upstreams/*.yaml`, and each moved skill's `UPSTREAM.md`.
4. **Host projections.** Run `npm run project-hosts`. Commit any regenerated adapter files and the Kilo and Z Code guard lists.
5. **Final checks**, all on the release branch:
   - `npm run check` (typecheck, tests, validate, eval)
   - `npm run check-upstreams`
   - `npm run link-plugin`, then `npm run doctor` must report `status: identical`
   - the Phase 0 token budget report, showing every ceiling at or below its starting value
   - the capability inventory test, showing every pre-plan capability row mapped
6. **Install smoke test** from the release branch, recording the results in the release PR:
   - **Cursor:** in the linked local plugin, `/debug`, `/measure`, `/methodrail-review`, `/simplify` and `/catch-up` resolve.
   - **Claude Code:** with the local plugin, `/methodrail:debug`, `/methodrail:methodrail-review` and `/methodrail:simplify` resolve. A model-invocable skill (`debug`) triggers from a plain "this test is failing" prompt.
   - **Kimi Code and Z Code:** conformance tests green. Mark live checks `blocked` if those hosts aren't available.
7. **Release PR** to `main` titled `Release v0.11.0`. It contains the version bump, CHANGELOG, docs and projections, and links the phase PRs. Stop here and ask the user for the go-ahead.

**7.2 Publish: only after the user's explicit go-ahead**

1. Merge the release PR.
2. Tag the merge commit with an annotated tag, following the v0.8.0 precedent: `git tag -a v0.11.0 -m "v0.11.0 Skill portfolio and token efficiency"`. Push the tag.
3. Create a GitHub release from the tag, with the 0.11.0 CHANGELOG entry as its notes, including the migration table and evidence status.
4. Check the published state:
   - on a fresh Claude Code session, update the marketplace and install `methodrail@methodrail` at 0.11.0, then repeat the Claude smoke checks
   - re-run `npm run link-plugin` and `npm run doctor` from `main`

**7.3 After release**

- Record the release in `docs/internal/` with the live battery results, or their `blocked` status, and the token figures.
- Schedule the first usage report under the new tiers after two weeks of ledger data. It feeds the promotion and demotion rule from Phase 4.

Done when: v0.11.0 is tagged and published, every version field reads `0.11.0`, the CHANGELOG has the migration table and an honest evidence status, the install smoke tests passed or are explicitly `blocked`, and `doctor` reports `identical` against the release.

## Traceability

| Finding | Phase |
|---|---|
| 21 skills never loaded; long-tail maintenance | 0.1, 4 (tier) |
| Near-duplicate clusters | 4.1–4.5 |
| `when_to_use` duplication; listing budget | 1.1, 5.3 |
| `diagnosing-bugs` description length | 1.2 |
| Repeated PROJECT.md, verification and model-role text | 1.3, 1.4, 2.3 |
| `how` and `code-review` body size | 2.1, 2.2 |
| Certainty wording; full-output reading; redundant re-runs | 3.1, 3.4 |
| `why` fan-out by default | 3.2 |
| Review independence cost | 3.3 |
| Prohibition-heavy prose | 3.5 |
| Name clashes on Claude Code | 5.1, 5.2 |
| Thin live evidence | 0.5, 3 and 4 gates, 6 |
| PROJECT.md / invariant value unmeasured | 6 |
| Explicit invocations missing from the ledger | 0.2 |
| `observe` maintainer section, duplicate Neighbors lists, stale `/refactor` | 1.5, 1.6 |
| Retiring what hosts now do natively (handoff, ketchup) | 4 (extended tier; no removal without usage and host-parity evidence) |
| Inconsistent or opaque skill names; prefix policy | 4.6–4.9, 5.4 |
| Explicit skills hard for agents to reach on Claude Code | 5.5 |
| Same-named skills from pstack and Matt Pocock installed alongside | 5.6 |
| Ship the work as a new version | Builder handoff, 0.6, 7 |

## Decisions

Recorded 2026-12-07.

- **D1, decided.** The bug skill is `debug`, made model-invocable: `methodrail:debug` on Claude Code, `/debug` elsewhere. `diagnosing-bugs` retires into it.
- **D2, decided.** One explicit `measure` skill owns the performance, hillclimb, runtime-forensics and trace-forensics playbooks.
- **D3, decided.** The review skill keeps the name `methodrail-review` on every host, for consistency. Cursor reserves `review`. Claude Code shows it as `methodrail:methodrail-review`.
- **D4, decided.** `simplify` keeps its name. Claude Code users invoke `/methodrail:simplify`, as already documented in `docs/install.md`. Phase 5 extends that note to the README and the Claude adapter.
- **D5, decided.** The extended tier ships installed by default.
- **D6, decided.** Adopt the [naming rules](#naming-rules) and the link-first-mention rule (Phase 5.4–5.5).
- **D7, decided.** Adopt the four renames in Phase 4.6–4.9. Keep all other names, including the verification family and the established upstream terms.

## Naming rules

Canonical home after Phase 5: `skills/writing-for-agents/SKILL-MECHANICS.md`.

1. **Plain names by default.** Use the `methodrail-` prefix only when:
   - a host without namespacing reserves the plain name (today only `review` on Cursor, hence `methodrail-review`), or
   - the skill operates on Methodrail itself (`methodrail-init`).

   Claude Code already shows every skill as `methodrail:<name>`.
2. **The name is the intent word.** It is the word a user or agent would use for the intent, and the description starts with that word. A crowded listing can drop the description and leave only the name.
3. **No near-synonyms among model-invocable skills.** Similar names misroute more than a large catalogue does.
4. **Keep established upstream terms that carry meaning:** tdd, blast-radius, wayfinder, hillclimb, grill-with-docs, arena, swarm, interrogate.
5. **Short enough to type:** 20 characters at most for new names.
6. **Don't prefix to avoid third-party collisions.** Rely on host namespacing where it exists, and document overlaps everywhere else.
7. **A skill's first mention of another skill is a relative link,** so any agent on any host can open it.

## Out of scope

- Deleting any capability's procedure.
- A router, a scheduler, or a new runtime. CONTRIBUTING's architecture boundary still holds.
- Compressing skill text with prompt-compression tools or terse rewrites. Pruning is by deletion and disclosure only.
- Changes to consuming projects' harnesses. Phase 6 only measures them.
