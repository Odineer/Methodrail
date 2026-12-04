# Capability map

Canonical Methodrail surface. One owner per capability. Provenance is metadata, not a visible namespace.

| Capability | Canonical skill | Origin | Invocation | Escalates to | Used by |
|---|---|---|---|---|---|
| Project harness init | `methodrail-init` | Methodrail-native | explicit | `create-verification-skill`, `refresh-model-routing` | humans |
| Task-based model policy | `refresh-model-routing` | Methodrail-native | explicit | — | `methodrail-init` |
| Existing-system investigation | `investigate` | Methodrail-native | explicit | `how`, `why`, `observe`, `research`, `prototype`, `blast-radius` | humans |
| Feature delivery | `develop` | Methodrail-native + Ponytail composed + Karpathy-inspired guidelines composed | explicit | `grill-with-docs`, `domain-modeling`, `wayfinder`, `architect`, `prototype`, `tdd`, `swarm` for substantial independent slices, `code-review`, `verify-change`, `blast-radius`, `create-verification-skill`, `maintain-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill` | humans |
| Failure diagnosis and fix | `debug` | Methodrail-native | explicit | `diagnosing-bugs`, `observe`, `runtime-forensics`, `trace-forensics`, `performance`, `hillclimb`, `tdd`, `blast-radius` (shared behavior, boundary crossings, or uncertain impact), `code-review`, `verify-change`, `create-verification-skill`, `maintain-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill` | humans |
| Behavior-preserving reduction across selected targets | `simplify` | Methodrail-native + Ponytail composed + Karpathy-inspired guidelines composed | explicit | `how`, `codebase-design`, `blast-radius`, `code-review`, `verify-change`, `maintain-verification-skill`, `maintain-formal-verification-skill`, `swarm` for substantial independent slices | humans |
| Scope-wide comment clearing with constraints encoded before deletion | `clear-comments` | pstack no-comments + Matt Pocock comment audit, concept-derived | explicit | `why`, `simplify` (reshape targets), `maintain-verification-skill` (feature-map guards), `verify-change` | humans |
| Evidence-backed project maintenance | `maintain-project` | Methodrail-native | explicit | `improve-codebase-architecture` (`survey-only`), `maintain-verification-skill` (named action and coverage), `maintain-formal-verification-skill` (named action and coverage), `simplify`, `debug`, `develop` when a selected repair requires that owner, `swarm` for substantial independent slices | humans |
| Change review workflow | `methodrail-review` | Methodrail-native | explicit | `code-review`, `blast-radius`, `verify-change` | humans |
| Current codebase understanding | `how` | pstack | model-invoked | `observe` | `investigate`, `develop`, `simplify`, `architect` |
| Historical motivation | `why` | pstack | model-invoked | — | `investigate`, `architect` |
| Live behavior | `observe` | Methodrail-native | model-invoked | `runtime-forensics` | `investigate`, `debug`, `verify-change` |
| External/reference research | `research` | Matt Pocock | model-invoked | — | `investigate`, `wayfinder` |
| Impact beyond the diff | `blast-radius` | pstack | model-invoked | `arena` (wide changes) | `develop`, `debug`, `simplify`, `methodrail-review` |
| Domain vocabulary and durable domain decisions | `domain-modeling` | Matt Pocock | model-invoked | Glossary updates when project terms, ownership, lifecycle, or invariants crystallize; ADR offer when all three decision criteria hold | `develop`, `debug` when verified behavior changes the domain contract, `grill-with-docs`, `wayfinder` |
| Ambiguous requirements interview | `grill-with-docs` | Matt Pocock | explicit | `domain-modeling` | `develop`, `wayfinder` |
| Large uncertain planning | `wayfinder` | Matt Pocock | explicit | `grill-with-docs`, `research`, `prototype` | `develop` |
| Empirical experiment | `prototype` | Matt Pocock + Methodrail evidence semantics | explicit | — | `investigate`, `develop`, `wayfinder` |
| Architecture decision exercise | `architect` | pstack | explicit | `how`, `why`, `arena` | `develop` |
| Deep-module design vocabulary | `codebase-design` | Matt Pocock + Ponytail composed | model-invoked | `architect` when a decision exists | `tdd`, `simplify`, `improve-codebase-architecture` |
| Codebase-wide architecture survey and candidate selection | `improve-codebase-architecture` | Matt Pocock + Ponytail composed | explicit | `grill-with-docs`, `codebase-design` | humans; `maintain-project` for `survey-only` |
| Test-first implementation | `tdd` | Matt Pocock | model-invoked | `codebase-design`, `verify-change` | `develop`, `debug` |
| Baseline bug diagnosis | `diagnosing-bugs` | Matt Pocock + Ponytail composed + Karpathy-inspired guidelines composed | model/workflow invoked | `runtime-forensics`, `trace-forensics`, `performance` | `debug` |
| Completion verification | `verify-change` | Superpowers-derived | model/workflow invoked | `observe`, project verify skill; consumes a formal result without creating or auditing one | all workflows |
| Diff review: Standards, Spec, and Maintainability | `code-review` | Matt Pocock + Ponytail composed + Karpathy-inspired guidelines composed | model-invoked | `swarm` for substantial independent review assignments | `methodrail-review`, implementation workflows |
| Assessment and requested repair of received review findings | `receiving-code-review` | Superpowers-derived | model/workflow invoked | `debug`, `develop`, task-scoped `maintain-verification-skill`, `swarm` for independent slices, `verify-change` | humans; implementation workflows for disputed or ambiguous findings |
| Adversarial independent review | `interrogate` | pstack | explicit / high rigor | — | `methodrail-review` (suggested only) |
| Competing candidates | `arena` | pstack | explicit | `verify-change` | `architect`, `blast-radius` |
| Partitioned parallel work | `swarm` | pstack | explicit | `code-review` for returned implementation patches | humans, implementation and review workflows, large investigations |
| Durable spec from resolved intent | `to-spec` | Matt Pocock | explicit | — | `develop` after grilling |
| Tracer-bullet tickets | `to-tickets` | Matt Pocock | explicit | `blast-radius` for wide refactors | `develop` |
| Live-process instrumentation | `runtime-forensics` | pstack playbook | explicit | `diagnosing-bugs` | `debug` |
| Captured artifact diagnosis | `trace-forensics` | pstack playbook | explicit | `diagnosing-bugs`, `performance` | `debug` |
| Measured perf investigation | `performance` | pstack playbook | explicit | `hillclimb`, `architect` | `debug` |
| Iterative metric optimization | `hillclimb` | pstack playbook | explicit | `show-me-your-work` | `debug` |
| Rendered visual equivalence | `visual-parity` | pstack playbook | explicit | — | humans |
| Project verify skill generation | `create-verification-skill` | pstack | explicit | `maintain-verification-skill` | `methodrail-init`, `develop`, `debug` |
| Verify-skill upkeep | `maintain-verification-skill` | pstack | explicit | `create-verification-skill` if missing | `develop`, `debug`, `simplify` for task-scoped application; `maintain-project` when it names action and coverage; humans for a full audit |
| Compact decision trail | `show-me-your-work` | pstack | explicit | — | `hillclimb`, long runs |
| Session lessons as candidates | `reflect` | pstack + Matt retro composed | explicit | knowledge / skill / structural-enforcement candidates | humans |
| Human catch-up | `ketchup` | pstack | explicit | — | humans |
| Formal check creation | `create-formal-verification-skill` | pstack | explicit | `maintain-formal-verification-skill` | humans; `develop` and `debug` only for an express formal target |
| Formal check upkeep | `maintain-formal-verification-skill` | pstack | explicit | suggest `create-formal-verification-skill` when none exist, without running it | `develop`, `debug`, and `simplify` when recorded coverage is touched; `maintain-project` when it names action and coverage |
| Cross-session continuity | `handoff` | Matt Pocock | explicit | — | humans, long sessions, `prototype` round-trips |
| Agent-facing document design | `writing-for-agents` | Matt Pocock | model-invoked | skill mechanics | `methodrail-init`, skill maintenance, harness generation, verification-skill generation, agent-facing docs |

Typical artifacts, not process nesting: `how` → implementation understanding; `observe` → runtime evidence; `why` → historical rationale; `domain-modeling` → vocabulary; `prototype` → empirical evidence; `wayfinder` → decision map; `architect` → decision; `tdd` → behavioral tests; `verify-change` → fresh verification; `code-review` → findings; `show-me-your-work` → trail; `reflect` → learning candidates; `ketchup` → human catch-up; `handoff` → continuity artifact.

## Ownership decisions

- **Debugging baseline:** `diagnosing-bugs` (Matt). Superpowers `systematic-debugging` and the previous Methodrail skill are not public. Superpowers tracing/pressure techniques are composed into `diagnosing-bugs`.
- **TDD:** `tdd` (Matt). Superpowers TDD and pstack TDD are not public. Superpowers pressure material is a `tdd` reference. Verification-without-TDD remains `verify-change`.
- **Prototype:** one public `prototype`. Matt's throwaway branches plus Methodrail evidence semantics. pstack prototype playbook is a reference, not a competing skill.
- **Invocation:** `explicit` means host discovery is off (`disable-model-invocation: true`). Workflows and other parent skills may still load that skill when their procedure's conditions match. `interrogate` is suggest-only: name it and wait. Canonical rules: [SKILL-MECHANICS](../skills/writing-for-agents/SKILL-MECHANICS.md).
- **Review:** `/methodrail-review` is the workflow; `code-review` owns diff inspection. `interrogate` is suggest-only.
- **Implement:** Matt `implement` is not shipped. `/develop` owns the lifecycle and reuses `tdd` / `code-review` / `verify-change`.
- **Simplicity:** `references/simplicity.md` is the shared procedure, including change-created cleanup and the comment keep-list. `clear-comments` applies that keep-list to a selected scope; it does not own a second comment rule. There is no public Ponytail or karpathy-guidelines skill, command, or review axis. Compose into `develop`, `codebase-design`, `simplify`, `diagnosing-bugs`, `code-review`, and `improve-codebase-architecture`.
- **Assumptions:** `references/decision-frontier.md` owns uncertainty resolution, including consequential assumptions. Do not add an assumption ledger or a public clarification skill.
- **Architecture maintenance:** `improve-codebase-architecture` owns codebase-wide discovery and selection. `/simplify` executes selected behavior-preserving reductions. A survey-shaped `/simplify` request routes to `improve-codebase-architecture` without starting implementation. `maintain-project` may request `survey-only` and must stop before that skill's selection prompt.
- **Project maintenance:** `maintain-project` owns cross-lane discovery, ranking, and reconciliation for architecture, verification, and build/tooling/documentation debt. A bare invocation audits and does not edit. Specialists keep their procedures. There is no debt ledger or consumer runtime.
- **Control planes:** `poteto-mode`, `ask-matt`, `using-superpowers`, `setup-*` global routers, and Ponytail commands/hooks are not imported.
- **Skill authoring:** `writing-for-agents` subsumes the earlier `writing-great-skills` concept. Do not ship both.
- **Model routing:** `references/model-routing.md` owns tiers, precedence, fallback, and evidence. `refresh-model-routing` maintains `.methodrail/MODELS.yaml`. Skills keep logical role names. There is no custom router or model SDK.
- **Handoff:** operational skill for Methodrail's handoff context transition. Explicit-only.
- **Catch-up:** `ketchup` explains outcomes and pending user decisions in the current conversation. It does not write a handoff, a decision log, or a learning note, and it does not resume the work.
- **Formal verification:** `create-formal-verification-skill` and `maintain-formal-verification-skill` own project-local formal checks. App-driving verification stays with `create-verification-skill` and `maintain-verification-skill`. `verify-change` judges an existing formal result and does not create or audit one. Ordinary edits do not start formal creation.
- **Upstream sync:** `sync-upstream` is a project skill at `.cursor/skills/sync-upstream/`. Cursor discovers it when this repository is the workspace. It is not a consumer capability and is not shipped by the plugin.
