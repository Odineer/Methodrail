# Upstream skill matrix

Classification of considered upstream skills. Decisions: **ADOPT** (substantially intact), **ADAPT** (meaningful Methodrail integration), **COMPOSE** (reused inside another canonical skill), **HOST-SPECIFIC** (not portable enough), **SKIP**.

Inspected revisions: [matt-pocock.yaml](../upstreams/matt-pocock.yaml), [pstack.yaml](../upstreams/pstack.yaml), [superpowers.yaml](../upstreams/superpowers.yaml), [ponytail.yaml](../upstreams/ponytail.yaml), [karpathy-guidelines.yaml](../upstreams/karpathy-guidelines.yaml), [addy-osmani.yaml](../upstreams/addy-osmani.yaml), [shadcn-improve.yaml](../upstreams/shadcn-improve.yaml).

## mattpocock/skills

| Skill | Purpose | Decision | Canonical Methodrail capability | Reason | Host requirements |
|---|---|---|---|---|---|
| domain-modeling | Ubiquitous language, glossary, ADRs | ADAPT | `domain-modeling` | Stronger than Methodrail's version; glossary location made project-native | portable |
| diagnosing-bugs | Feedback-loop diagnosis | ADAPT | `diagnosing-bugs` | Won comparative review vs Superpowers and Methodrail | portable; HITL script optional |
| tdd | Red-green vertical slices at seams | ADAPT | `tdd` | Best seam/anti-pattern guidance; compatible with Methodrail's "not only TDD" rule | portable |
| codebase-design | Deep modules / seams | ADAPT | `codebase-design` | Distinct from `architect` | portable; DESIGN-IT-TWICE prefers subagents |
| code-review | Standards vs Spec axes | ADAPT | `code-review` | Preserves both dimensions and adds Maintainability; `/methodrail-review` orchestrates | subagent-optional |
| grill-with-docs | Interview + glossary/ADRs | ADAPT | `grill-with-docs` | Composes grilling; explicit only | portable |
| grilling | Design-tree interview | COMPOSE | inside `grill-with-docs` | Avoid a second interview skill | portable |
| wayfinder | Decision-ticket map through fog | ADAPT | `wayfinder` | Operational decision frontier | tracker optional; local markdown fallback |
| prototype | Throwaway logic/UI experiment | ADAPT | `prototype` | Plus Methodrail evidence record | portable |
| research | Primary-source research | ADAPT | `research` | Distinct from how/why/observe | subagent-optional |
| improve-codebase-architecture | Hot-spot deepening hunt | ADAPT | `improve-codebase-architecture` | Distinct from `architect` | portable |
| to-spec | Crystallize resolved intent | ADAPT | `to-spec` | Not a duplicate of grilling | tracker optional |
| to-tickets | Tracer-bullet tickets | ADAPT | `to-tickets` | Tracker behavior isolated | tracker optional |
| implement | Spec/tickets → TDD → review | SKIP | `/develop` | Competes with Methodrail lifecycle ownership; disciplines reused | — |
| ask-matt | Router over Matt skills | SKIP | Methodrail workflows | Competing global control plane | — |
| setup-matt-pocock-skills | Per-repo tracker/domain setup | SKIP | `methodrail-init` | Org-specific bootstrap | — |
| triage | Issue-tracker state machine | SKIP | — | Tracker-specific, not central | issue-tracker |
| resolving-merge-conflicts | Intent-traced merge | SKIP | — | Useful but not core Methodrail | git |
| wizard | HITL bash wizard | SKIP | — | Personal/ops helper, not core | runtime-tool |
| writing-for-agents | Agent-facing document design | ADAPT | `writing-for-agents` | Current canonical skill; subsumes writing-great-skills | portable |
| handoff | Cross-session continuity document | ADAPT | `handoff` | Operational Methodrail handoff transition; explicit-only | portable |
| retro | Environment retrospective | COMPOSE | inside `reflect` tooling lens | Navigation, unwired checks, mechanical standards, instruction load, and tool access. No public retro skill | portable |
| grill-me / remaining productivity/* | Personal productivity | SKIP | — | Not central | — |
| in-progress/* / misc/* | Unstable or personal | SKIP | — | Do not import incomplete skills | — |

## pstack (cursor/plugins)

| Skill | Purpose | Decision | Canonical Methodrail capability | Reason | Host requirements |
|---|---|---|---|---|---|
| how | Question-driven implementation map | ADAPT | `how` | Stronger than Methodrail how | subagent-optional |
| why | Historical evidence categories | ADAPT | `why` | Stronger epistemics | MCP-optional; git required |
| blast-radius | Prove safety facts beyond grep | ADAPT | `blast-radius` | More than static dependency search | portable |
| architect | Ground, sketch alternatives, implement | ADAPT | `architect` | Distinct from codebase-design | subagent/arena optional |
| arena | Compete on the same artifact | ADAPT | `arena` | Not a generic spawn-agents skill | subagent-required for full fidelity; degrades |
| swarm | Partition independent slices | ADAPT | `swarm` | Distinct from arena | cloud-optional; local subagents degrade |
| interrogate | Independent multi-reviewer verdict | ADAPT | `interrogate` | Replaces Methodrail reimplementation | multi-model-optional |
| create-verification-skill | Interview repo, generate verify skill | ADAPT | `create-verification-skill` | Discovery and application are caller-scoped; init still confirms before writes | runtime-tool when generating live drive |
| maintain-verification-skill | Source + live coverage of feature map | ADAPT | `maintain-verification-skill` | Full audit preserved; task-scoped mode does not ship a PR | runtime-tool; subagent-optional |
| show-me-your-work | Decision/evidence TSV | ADAPT | `show-me-your-work` | Transcript ≠ decision log | portable |
| reflect | Mine session for skill edits | ADAPT | `reflect` | Candidates only, no auto-rules. Retro's environment lens is composed here | subagent/multi-model-optional |
| ketchup | Human catch-up and pending decisions | ADAPT | `ketchup` | Explicit and read-only. No bro dependency. Older pending decisions survive the window | portable |
| ketchup-video | Slide-video catch-up | SKIP | — | Deferred. No renderer, ffmpeg, or public skill in this slice | media |
| create-formal-verification-skill | One project-local formal check | ADAPT | `create-formal-verification-skill` | Shared formal contract. No mandatory statechart | portable; the project's verifier |
| maintain-formal-verification-skill | Align formal checks with code | ADAPT | `maintain-formal-verification-skill` | Sync record covers dirty inputs. No product edits | portable |
| statechart | TLA+ chart and shortest bug path | SKIP | — | Deferred. Reports use the installed verifier's raw output | Java/TLC; mise |
| runtime-forensics playbook | Live instrumentation | ADAPT | `runtime-forensics` | Escalation operator | runtime-tool-required |
| trace-forensics playbook | Diagnose from capture | ADAPT | `trace-forensics` | Distinct from live forensics | portable (artifact parser) |
| perf-issue playbook | Measured perf | ADAPT | `performance` | Measurement-first | runtime-tool-optional |
| hillclimb playbook | One-change metric loop | ADAPT | `hillclimb` | Distinct from one-off perf | portable |
| visual-parity playbook | Image-diff equivalence | ADAPT | `visual-parity` | Rendered comparison | browser-required |
| prototype playbook | Specialized probes | COMPOSE | `prototype` reference | Not a second prototype skill | — |
| tdd | pstack TDD | SKIP | `tdd` (Matt) | Duplicate TDD owner | — |
| poteto-mode | Global router + playbooks | SKIP | Methodrail workflows | Competing control plane | Cursor-specific |
| setup-pstack | Model-role assignment | SKIP | `refresh-model-routing` | Host bootstrap; Methodrail keeps task policy instead of importing setup-pstack | Cursor-specific |
| principle-* | First-principles library | COMPOSE | [Methodrail principles](principles.md) and linked skill owners | Principle names and task triggers are indexed in the existing methodology; no parallel public skills or router | portable |
| no-comments + Comment Sicko | Strip comments before review; encode claimed constraints | ADAPT | `clear-comments` | Agents copy workaround comments; Methodrail keeps one keep-list in simplicity and encodes constraints before deleting | portable; subagent optional |
| automate-me / unslop / bro / teach / recall / figure-it-out / technical-writing / typescript-best-practices | Style, personal, or language-specific | SKIP | — | Not core Methodrail | mixed |
| benny automations / Graphite shipping playbooks | Org release flows | SKIP | — | Host/org-specific | GitHub/Graphite |

Fidelity deviations for ketchup and the formal pair: no `bro`, no ketchup-video, no statechart, mise, or Java install in Methodrail. Comparison: [session-and-formal-verification-upstream-comparison.md](../docs/internal/session-and-formal-verification-upstream-comparison.md).

## obra/superpowers

| Skill | Purpose | Decision | Canonical Methodrail capability | Reason | Host requirements |
|---|---|---|---|---|---|
| verification-before-completion | Hard evidence gate | ADAPT | `verify-change` | Strongest completion gate; Methodrail name kept | portable |
| systematic-debugging | Four-phase root cause | COMPOSE | inside `diagnosing-bugs` | Lost the public-skill comparison; tracing/pressure kept | portable |
| test-driven-development | Iron-law TDD | COMPOSE | inside `tdd` references | Duplicate TDD; pressure/honesty rules reused | portable |
| using-superpowers | Global skill bootstrap | SKIP | Methodrail workflows | Competing control plane | — |
| brainstorming / writing-plans / executing-plans | Planning OS | SKIP | `wayfinder`, `/develop` | Overlapping orchestration | — |
| requesting-code-review | Request a review | SKIP | `/methodrail-review`, `code-review` | Existing review entrypoints | — |
| receiving-code-review | Assess and address existing review findings | ADAPT | `receiving-code-review` | Verification before implementation and evidence-backed disposition | portable |
| subagent-driven-development / dispatching-parallel-agents | Parallel execution OS | SKIP | `swarm`, `arena` | Overlapping orchestration | subagent-required |
| using-git-worktrees | Worktree isolation | SKIP | arena/swarm output paths | Helper, not a product skill | git |
| finishing-a-development-branch / writing-skills | Superpowers packaging | SKIP | — | Org-specific | — |

## DietrichGebert/ponytail

| Skill | Purpose | Decision | Canonical Methodrail capability | Reason | Host requirements |
|---|---|---|---|---|---|
| ponytail | Reuse, native-capability, and necessity ladder for implementation | COMPOSE | `references/simplicity.md` via `develop`, `codebase-design`, `simplify` | Useful simplicity discipline without a competing workflow | portable |
| ponytail-review | Diff review for unnecessary complexity | COMPOSE | inside `code-review` Maintainability | Review complexity within the requested diff | portable |
| ponytail-audit | Repo-wide over-engineering survey | COMPOSE | inside `improve-codebase-architecture` | Survey owner already exists; rank by benefit and risk, not deleted lines | portable |
| ponytail-debt / ponytail-gain / ponytail-help | Debt ledger, scoreboard, command help | SKIP | — | Markers, metrics, and host commands are out of scope | mixed |
| intensity modes / hooks / host routers | Always-on `/ponytail` activation | SKIP | Methodrail workflows | Competing control plane | host-specific |

Fidelity deviations for the composed skills: no intensity modes; no `ponytail:` markers; no one-check/no-framework testing rule; no "ship the lazy subset" substitution; no "Lean already. Ship." verdict; retain justified contract and test seams. Comparison: [ponytail-upstream-comparison.md](../docs/internal/ponytail-upstream-comparison.md). The comment keep-list in `references/simplicity.md` is adapted from pstack `no-comments`; `clear-comments` applies it to a selected scope.

## multica-ai/andrej-karpathy-skills

| Skill | Purpose | Decision | Canonical Methodrail capability | Reason | Host requirements |
|---|---|---|---|---|---|
| karpathy-guidelines | Surgical edits, assumptions, verifiable goals | COMPOSE | `references/simplicity.md` and `references/decision-frontier.md` via `develop`, `simplify`, `diagnosing-bugs`, `code-review` | Incremental cleanup, hunk-scope, and assumption handling without a competing workflow | portable |
| CLAUDE.md / CURSOR.md / always-on Cursor rule / plugin marketplace | Host installation and global activation | SKIP | Methodrail workflows | Competing control plane | host-specific |

Fidelity deviations: no stop-when-unclear; no single-use-abstraction ban; no 200-to-50 rewrite metric; no skip of "impossible" failure paths; no assumption ledger; `verify-change` stays stronger than compact success-loop examples. Comparison: [karpathy-upstream-comparison.md](../docs/internal/karpathy-upstream-comparison.md).

## addyosmani/agent-skills

Snapshot `6ca0cd7db39b41b1c37e26d335c507ee92382c6d` (reviewed 2026-10-10). MIT, Copyright (c) 2025 Addy Osmani. Twenty-five skills were present. No extra skill was discovered. COMPOSE and SKIP stay report-only.

| Skill | Purpose | Decision | Canonical Methodrail capability | Reason | Host requirements |
|---|---|---|---|---|---|
| using-agent-skills | Lifecycle selection | SKIP | Methodrail workflows | Existing owners already select the lifecycle | — |
| interview-me | Requirements interview | SKIP | `grill-with-docs` | Keep batched grilling and the shared human-decision rule | — |
| idea-refine | Ideation | SKIP | — | No new ideation owner in this release | — |
| spec-driven-development | Spec before code | COMPOSE | `to-spec`, `develop` | Observable criteria, boundaries, and readiness. No per-phase human gate | portable |
| constraint-driven-development | Check the checks | COMPOSE | `code-review` | Scrutiny of weakened tests and checks. No constraints-setup workflow | portable |
| planning-and-task-breakdown | Task graph | COMPOSE | `to-tickets` | Acceptance, dependencies, and existing proof. No routine quiz | portable |
| incremental-implementation | Verified slices | COMPOSE | `develop` | Meaningful slices. Current commit authority stays | portable |
| test-driven-development | Red-green commands | COMPOSE | `tdd` | Discover the repository's focused and broader commands | portable |
| context-engineering | Selective context | COMPOSE | context and composition references | Selective loading and bounded phase continuity. No token planner | portable |
| source-driven-development | Primary sources | SKIP | `research` | Existing research capability | — |
| doubt-driven-development | In-flight doubt | SKIP | `code-review`, `interrogate` | No universal adversarial loop. Interrogate stays suggest-only | — |
| frontend-ui-engineering | UI specialist | SKIP | — | Deferred | — |
| api-and-interface-design | API specialist | SKIP | — | Deferred | — |
| browser-testing-with-devtools | Browser checks | SKIP | project verification | Verification stays portable and tool-aware | browser |
| debugging-and-error-recovery | Debug loop | SKIP | `diagnosing-bugs` | Proportional diagnosis stays Methodrail-native | — |
| code-review-and-quality | Multi-axis review | COMPOSE | `code-review` | Relevant correctness and verification effectiveness within the existing review axes | portable |
| code-simplification | Simplify | SKIP | `references/simplicity.md` | Existing simplicity owner | — |
| security-and-hardening | Security specialist | SKIP | — | Deferred. Relevant review concerns still apply | — |
| performance-optimization | Performance specialist | SKIP | `performance` | Existing measured performance operators | — |
| git-workflow-and-versioning | Commit cadence | SKIP | — | No forced commit cadence or line-count quota | git |
| ci-cd-and-automation | Release automation | SKIP | — | Deferred | — |
| deprecation-and-migration | Migration specialist | SKIP | — | Deferred | — |
| documentation-and-adrs | Docs and ADRs | SKIP | `domain-modeling`, `writing-for-agents` | Existing owners | — |
| observability-and-instrumentation | Observability specialist | SKIP | — | Deferred | — |
| shipping-and-launch | Launch specialist | SKIP | — | Deferred | — |

Deviations: no five public review axes, no `CONSTRAINTS.md` or floor-guard script, no invented numeric thresholds, no `tasks/todo.md` requirement, no commit-per-slice rule, and no automatic catalog or browser-devtools workflow. Primary origins of adapted skills stay on their existing upstreams.

## shadcn/improve

Snapshot `cac56e1ebd3c279aa9153616cfeac7b174ab90f9` (reviewed 2026-11-16). MIT, Copyright (c) 2026 shadcn. One skill was present. COMPOSE stays report-only.

| Skill | Purpose | Decision | Canonical Methodrail capability | Reason | Host requirements |
|---|---|---|---|---|---|
| improve | Read-only audit, executor-grade plans, dispatched execution, backlog reconcile | COMPOSE | `maintain-project`, `to-tickets`, `swarm`, task packet | Audit, survey, review, planning, and delegated execution already have owners. Stop conditions, drift stamps, child guardrails, evidence vetting, and patch-review checks were missing | portable |

Deviations: no public `improve` skill, no `plans/` backlog by default, no pasted source excerpts in tickets, no hardcoded executor model (model routing keeps logical roles), no nine-category audit or effort levels (maintain-project v1 lanes stay), no direction or feature suggestions, and no issue publishing flag.
