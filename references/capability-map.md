# Capability map

Canonical Methodrail surface. One owner per capability. Provenance is metadata, not a visible namespace.

| Capability | Canonical skill | Origin | Invocation | Escalates to | Used by | Tier |
|---|---|---|---|---|---|---|
| Project harness init | `methodrail-init` | Methodrail-native | explicit | `create-verification-skill`, `refresh-model-routing` | humans | core |
| Task-based model policy | `refresh-model-routing` | Methodrail-native | explicit | — | `methodrail-init` | extended |
| Existing-system investigation | `how` | Methodrail-native (procedure in `references/investigation.md`) | model-invoked | `why`, `observe`, `research`, `prototype`, `blast-radius` | humans | core |
| Feature delivery | `develop` | Methodrail-native + Ponytail composed + Karpathy-inspired guidelines composed | explicit | `grill-with-docs`, `domain-modeling`, `wayfinder`, `architect`, `prototype`, `tdd`, `swarm` for substantial independent slices, `methodrail-review`, `verify-change`, `blast-radius`, `create-verification-skill`, `maintain-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill` | humans | core |
| Failure diagnosis and fix | `debug` | Methodrail-native | model-invoked | `observe`, `measure`, `tdd`, `blast-radius` (shared behavior, boundary crossings, or uncertain impact), `methodrail-review`, `verify-change`, `create-verification-skill`, `maintain-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill` | humans | core |
| Behavior-preserving reduction across selected targets | `simplify` | Methodrail-native + Ponytail composed + Karpathy-inspired guidelines composed | explicit | `how`, `codebase-design`, `blast-radius`, `methodrail-review`, `verify-change`, `maintain-verification-skill`, `maintain-formal-verification-skill`, `swarm` for substantial independent slices | humans | core |
| Scope-wide comment clearing with constraints encoded before deletion | `clear-comments` | pstack no-comments + Matt Pocock comment audit, concept-derived | explicit | `why`, `simplify` (reshape targets), `maintain-verification-skill` (feature-map guards), `verify-change` | humans | extended |
| Evidence-backed project maintenance | `maintain-project` | Methodrail-native | explicit | `architecture-survey` (`survey-only`), `maintain-verification-skill` (named action and coverage), `maintain-formal-verification-skill` (named action and coverage), `simplify`, `debug`, `develop` when a selected repair requires that owner, `swarm` for substantial independent slices | humans | extended |
| Change review workflow | `methodrail-review` | Methodrail-native | model-invoked | `blast-radius`, `verify-change` | humans | core |
| Current codebase understanding | `how` | pstack | model-invoked | `observe` | `develop`, `simplify`, `architect` | core |
| Historical motivation | `why` | pstack | model-invoked | — | `architect` | core |
| Live behavior | `observe` | Methodrail-native | model-invoked | `measure` | `debug`, `verify-change` | core |
| External/reference research | `research` | Matt Pocock | model-invoked | — | `how`, `wayfinder` | core |
| Impact beyond the diff | `blast-radius` | pstack | model-invoked | `arena` (wide changes) | `develop`, `debug`, `simplify`, `methodrail-review` | core |
| Domain vocabulary and durable domain decisions | `domain-modeling` | Matt Pocock | model-invoked | Glossary updates when project terms, ownership, lifecycle, or invariants crystallize; ADR offer when all three decision criteria hold | `develop`, `debug` when verified behavior changes the domain contract, `grill-with-docs`, `wayfinder` | core |
| Ambiguous requirements interview | `grill-with-docs` | Matt Pocock | explicit | `domain-modeling` | `develop`, `wayfinder` | extended |
| Large uncertain planning | `wayfinder` | Matt Pocock | explicit | `grill-with-docs`, `research`, `prototype` | `develop` | extended |
| Empirical experiment | `prototype` | Matt Pocock + Methodrail evidence semantics | explicit | — | `how`, `develop`, `wayfinder` | extended |
| Architecture decision exercise | `architect` | pstack | explicit | `how`, `why`, `arena` | `develop` | extended |
| Deep-module design vocabulary | `codebase-design` | Matt Pocock + Ponytail composed | model-invoked | `architect` when a decision exists | `tdd`, `simplify`, `architecture-survey` | core |
| Codebase-wide architecture survey and candidate selection | `architecture-survey` | Matt Pocock + Ponytail composed | explicit | `grill-with-docs`, `codebase-design` | humans; `maintain-project` for `survey-only` | extended |
| Test-first implementation | `tdd` | Matt Pocock | model-invoked | `codebase-design`, `verify-change` | `develop`, `debug` | core |
| Baseline bug diagnosis | `debug` | Matt Pocock + Ponytail composed + Karpathy-inspired guidelines composed | model-invoked | `measure` | `debug` | core |
| Completion verification | `verify-change` | Superpowers-derived | model/workflow invoked | `observe`, project verify skill; consumes a formal result without creating or auditing one | all workflows | core |
| Diff review: Standards, Spec, and Maintainability | `methodrail-review` | Matt Pocock + Ponytail composed + Karpathy-inspired guidelines composed | model-invoked | `swarm` for substantial independent review assignments | `methodrail-review`, implementation workflows | core |
| Assessment and requested repair of received review findings | `review-feedback` | Superpowers-derived | model/workflow invoked | `debug`, `develop`, task-scoped `maintain-verification-skill`, `swarm` for independent slices, `verify-change` | humans; implementation workflows for disputed or ambiguous findings | core |
| Adversarial independent review | `interrogate` | pstack | explicit / high rigor | — | `methodrail-review` (suggested only) | extended |
| Competing candidates | `arena` | pstack | explicit | `verify-change` | `architect`, `blast-radius` | extended |
| Partitioned parallel work | `swarm` | pstack | explicit | `methodrail-review` for returned implementation patches | humans, implementation and review workflows, large investigations | extended |
| Durable spec from resolved intent | `to-spec` | Matt Pocock | explicit | — | `develop` after grilling | extended |
| Tracer-bullet tickets | `to-tickets` | Matt Pocock | explicit | `blast-radius` for wide refactors | `develop` | extended |
| Live-process instrumentation | `measure` | pstack playbook | explicit | `debug` | `debug` | core |
| Captured artifact diagnosis | `measure` | pstack playbook | explicit | `debug`, `measure` | `debug` | core |
| Measured perf investigation | `measure` | pstack playbook | explicit | `architect` | `debug` | core |
| Iterative metric optimization | `measure` | pstack playbook | explicit | `decision-log` | `debug` | core |
| Rendered visual equivalence | `verify-change` | pstack playbook (visual claims; `skills/verify-change/references/visual-claims.md`) | model-invoked | — | humans | core |
| Project verify skill generation | `create-verification-skill` | pstack | explicit | `maintain-verification-skill` | `methodrail-init`, `develop`, `debug` | core |
| Verify-skill upkeep | `maintain-verification-skill` | pstack | explicit | `create-verification-skill` if missing | `develop`, `debug`, `simplify` for task-scoped application; `maintain-project` when it names action and coverage; humans for a full audit | core |
| Compact decision trail | `decision-log` | pstack | explicit | — | `measure`, long runs | extended |
| Session lessons as candidates | `reflect` | pstack + Matt retro composed | explicit | knowledge / skill / structural-enforcement candidates | humans | extended |
| Human catch-up | `catch-up` | pstack | explicit | — | humans | extended |
| Formal check creation | `create-formal-verification-skill` | pstack | explicit | `maintain-formal-verification-skill` | humans; `develop` and `debug` only for an express formal target | extended |
| Formal check upkeep | `maintain-formal-verification-skill` | pstack | explicit | suggest `create-formal-verification-skill` when none exist, without running it | `develop`, `debug`, and `simplify` when recorded coverage is touched; `maintain-project` when it names action and coverage | extended |
| Cross-session continuity | `handoff` | Matt Pocock | explicit | — | humans, long sessions, `prototype` round-trips | extended |
| Agent-facing document design | `writing-for-agents` | Matt Pocock | model-invoked | skill mechanics | `methodrail-init`, skill maintenance, harness generation, verification-skill generation, agent-facing docs | core |

Typical artifacts, not process nesting: `how` → implementation understanding; `observe` → runtime evidence; `why` → historical rationale; `domain-modeling` → vocabulary; `prototype` → empirical evidence; `wayfinder` → decision map; `architect` → decision; `tdd` → behavioral tests; `verify-change` → fresh verification; `methodrail-review` → findings; `decision-log` → trail; `reflect` → learning candidates; `catch-up` → human catch-up; `handoff` → continuity artifact.

## Ownership decisions

- **Debugging baseline:** `debug` (Matt). Superpowers `systematic-debugging` and the previous Methodrail skill are not public. Superpowers tracing/pressure techniques are composed into `debug`.
- **TDD:** `tdd` (Matt). Superpowers TDD and pstack TDD are not public. Superpowers pressure material is a `tdd` reference. Verification-without-TDD remains `verify-change`.
- **Prototype:** one public `prototype`. Matt's throwaway branches plus Methodrail evidence semantics. pstack prototype playbook is a reference, not a competing skill.
- **Invocation:** `explicit` means host discovery is off (`disable-model-invocation: true`). Workflows and other parent skills may still load that skill when their procedure's conditions match. `interrogate` is suggest-only: name it and wait. Canonical rules: [SKILL-MECHANICS](../skills/writing-for-agents/SKILL-MECHANICS.md).
- **Review:** `methodrail-review` owns the standalone review workflow and diff inspection (v0.11 merged the former `code-review`). `interrogate` is suggest-only.
- **Implement:** Matt `implement` is not shipped. `/develop` owns the lifecycle and reuses `tdd` / `methodrail-review` / `verify-change`.
- **Simplicity:** `references/simplicity.md` is the shared procedure, including change-created cleanup and the comment keep-list. `clear-comments` applies that keep-list to a selected scope; it does not own a second comment rule. There is no public Ponytail or karpathy-guidelines skill, command, or review axis. Compose into `develop`, `codebase-design`, `simplify`, `debug`, `methodrail-review`, and `architecture-survey`.
- **Assumptions:** `references/decision-frontier.md` owns uncertainty resolution, including consequential assumptions. Do not add an assumption ledger or a public clarification skill.
- **Architecture maintenance:** `architecture-survey` owns codebase-wide discovery and selection. `/simplify` executes selected behavior-preserving reductions. A survey-shaped `/simplify` request routes to `architecture-survey` without starting implementation. `maintain-project` may request `survey-only` and must stop before that skill's selection prompt.
- **Project maintenance:** `maintain-project` owns cross-lane discovery, ranking, and reconciliation for architecture, verification, and build/tooling/documentation debt. A bare invocation audits and does not edit. Specialists keep their procedures. There is no debt ledger or consumer runtime.
- **Control planes:** `poteto-mode`, `ask-matt`, `using-superpowers`, `setup-*` global routers, and Ponytail commands/hooks are not imported.
- **Skill authoring:** `writing-for-agents` subsumes the earlier `writing-great-skills` concept. Do not ship both.
- **Model routing:** `references/model-routing.md` owns tiers, precedence, fallback, and evidence. `refresh-model-routing` maintains `.methodrail/MODELS.yaml`. Skills keep logical role names. There is no custom router or model SDK.
- **Handoff:** operational skill for Methodrail's handoff context transition. Explicit-only.
- **Catch-up:** `catch-up` explains outcomes and pending user decisions in the current conversation. It does not write a handoff, a decision log, or a learning note, and it does not resume the work.
- **Formal verification:** `create-formal-verification-skill` and `maintain-formal-verification-skill` own project-local formal checks. App-driving verification stays with `create-verification-skill` and `maintain-verification-skill`. `verify-change` judges an existing formal result and does not create or audit one. Ordinary edits do not start formal creation.
- **Upstream sync:** `sync-upstream` is a project skill at `.cursor/skills/sync-upstream/`. Cursor discovers it when this repository is the workspace. It is not a consumer capability and is not shipped by the plugin.

## Tiers

`core` skills are the default path. `extended` skills stay installed, explicit-only, and unchanged in capability; they are named on the branch where they apply, not in a core skill's default flow. Extended skills get upstream sync on demand: `check-upstreams` still reports them, and a drift report on one does not force a release. The promotion and demotion rule is in `evals/release-policy.yaml` (`tiers`): a skill moves to extended after two releases with zero consumer loads in the usage report, and returns to core when loads recur or a measured failure needs it on a core path.
