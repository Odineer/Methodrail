---
name: develop
description: Implement a requested feature from repository evidence through focused verification. Run only when explicitly requested. Do not use for behavior-preserving structural work; use simplify for that.
when_to_use: Explicit request only (/develop), or an active parent skill names it. Implements a requested feature; behavior-preserving structural work is simplify.
disable-model-invocation: true
---

# Develop

Deliver the requested change with the smallest justified scope. This workflow sets intent, proportionality, and phase ownership. It does not duplicate leaf-skill procedures.

One workflow owner at a time. Leaf skills are bounded operators. They must not restart another development lifecycle.

```text
task
↓
cheap project-context lookup
↓
understand relevant existing system
↓
identify uncertainty
↓
resolve current decision frontier
↓
define observable success
↓
architecture/prototype only if justified
↓
plan proportionally
↓
implement with canonical discipline
↓
review each delegated slice as it returns
↓
methodrail-review the substantive integrated change
↓
repair material findings
↓
verify the final relevant state
↓
one owner completion report
```

## Cheap path first

Match effort to [rigor](../../references/rigor.md). Do not activate the whole stack.

**Tiny bounded change:** inspect → edit → deterministic check → done. An adequate existing check does not invoke [methodrail-review](../methodrail-review/SKILL.md), [create-verification-skill](../create-verification-skill/SKILL.md), [create-formal-verification-skill](../create-formal-verification-skill/SKILL.md), or a full [maintain-verification-skill](../maintain-verification-skill/SKILL.md) or [maintain-formal-verification-skill](../maintain-formal-verification-skill/SKILL.md) audit. A mechanical task may report a concise claim plus that check.

**Normal feature:** [how](../how/SKILL.md) if needed → acceptance criteria and the existing proof → [domain-modeling](../domain-modeling/SKILL.md) when the change introduces or changes product terms, ownership, lifecycle, or domain invariants → [tdd](../tdd/SKILL.md) / implementation in verified slices → `methodrail-review` on the substantive delta → repair material findings → [verify-change](../verify-change/SKILL.md) on the final state. Domain documentation is part of the feature when those concepts crystallize; use the canonical glossary and update its project index. Offer an ADR only when the [decision-record](../../references/protocols/decision-record.md) criteria hold, and wait for approval before writing it. Create or task-scoped verification maintenance only when [verification lifecycle](../../references/verification-lifecycle.md) selects it.

**Large uncertain redesign:** [wayfinder](../wayfinder/SKILL.md) → `domain-modeling` → `how` → [architect](../architect/SKILL.md) (design only: alternatives, recommendation, and unresolved questions; it must not implement) → [prototype](../prototype/SKILL.md) only for empirical claims → decision → implementation → [blast-radius](../blast-radius/SKILL.md) → `methodrail-review` → repair material findings → `verify-change`. If rigor is high, name [interrogate](../interrogate/SKILL.md) and wait for the user to invoke it. Review depth follows [rigor](../../references/rigor.md). Do not start [arena](../arena/SKILL.md) because the host can run it.

Keep `wayfinder`, `architect`, `prototype`, and `arena` off the routine path. Never load `interrogate` from this workflow.

## Workflow

1. Follow harness pointers only when relevant. Before relying on a stored note, follow [knowledge reuse](../../references/knowledge/reuse.md).
2. Classify uncertainty with the [decision frontier](../../references/decision-frontier.md), including the [human-decision rule](../../references/decision-frontier.md#consequential-assumptions). Resolve only currently actionable questions. Use the cheapest reliable method: deterministic tool, source/`how`, [observe](../observe/SKILL.md), [why](../why/SKILL.md), [research](../research/SKILL.md), `prototype`, `domain-modeling`, or a human. Ask one batch only when both conditions in that rule hold. Routine seams, helper names, and established conventions are not a batch.
3. Define observable success and select existing proof before editing. Apply [Verification](#verification). When a multi-step implementation plan is warranted, pair each meaningful outcome with the evidence that will verify it. Reuse a check across steps where appropriate; do not introduce a separate test or approval for every step. A tiny edit does not acquire a spec document.
4. Apply the [simplicity procedure](../../references/simplicity.md) before substantive implementation. Identify the existing owner, what can be reused, and what the change can retire. Keep mechanical edits on inspect → edit → check, with change-created cleanup after replacements or deletions.
5. Implement in focused increments with `tdd` at agreed seams when that is the honest strategy. When at least two substantial slices have settled interfaces, disjoint source and verification ownership, and isolated writable workspaces, use [swarm's implementation procedure](../swarm/SKILL.md#implementation-slices) to run them in parallel. Review each returned patch as it arrives, then resolve material findings before integrating it. Run small, coupled, or already delegated work locally. Prove each meaningful slice before starting a slice that depends on it. Follow established project patterns. Use [simplify](../simplify/SKILL.md) when the request is structural rather than a feature. Do not commit between slices unless the user asked.
6. If the work resolved or changed a project-specific term, ownership, lifecycle, or invariant, update the canonical glossary during this task through `domain-modeling`. If a new glossary was created, add its pointer to an existing `.methodrail/PROJECT.md`; do not create a second glossary or a project harness just to hold the pointer. Keep implementation details in code/docs where they belong. Offer a durable ADR only for a hard-to-reverse, surprising decision made among real alternatives; wait for approval before writing.
7. Before reporting complete, inspect this task's delta. Each hunk should support the requested outcome, necessary supporting work, required verification or metadata, or [change-created cleanup](../../references/simplicity.md#change-created-cleanup). Remove only this agent's unrelated edits; do not revert other contributors' work.
8. For a substantive change, run `methodrail-review` on the task-owned delta before completion. Pass a [review packet](../../references/protocols/review-packet.md): the request, acceptance criteria, that delta, base and worktree state, applicable standards, verification evidence, and known deviations. Review runs as one local pass by default; a separate reviewer or swarm review needs [rigor](../../references/rigor.md) 3 or higher, an explicit request, or a substantial independent slice. Reuse reviews for unchanged slices and inspect their interactions and any integration changes. Use [review-feedback](../review-feedback/SKILL.md) when received findings are disputed or materially ambiguous. Repair material findings, including demonstrated avoidable growth, inside this task. Do not start another lifecycle. Optional suggestions do not expand scope. Use `/methodrail-review` when the user requests a standalone review. An explicit review request still invokes methodrail-review even for a mechanical edit.
9. Use `observe` and the project verification skill when the claim is behavioral. If the task adds, changes, or removes user-facing behavior that an existing feature map represents or should represent, including a behavior the map does not yet list, invoke `maintain-verification-skill` in task-scoped mode. Update the index and the affected entries. Do not start a full audit. Then finish with `verify-change` on the final relevant state. If later edits, including review repairs, cleanup, or maintenance, change relevant state, rerun the affected verification before claiming completion.
10. This workflow emits one terminal [completion report](../../references/protocols/completion-report.md) for substantive work. Leaves return their results here. Summarize changed behavior, files, verification evidence, residual risk, and any durable knowledge worth proposing. Do not persist ordinary summaries. A mechanical task may use a concise claim plus its check.

Matt's `implement` skill is not a public Methodrail skill. `/develop` owns the lifecycle.

## Constraints

- Preserve unrelated user changes.
- Apply the [comment rule](../../references/simplicity.md#comments) to new prose and existing comments or docstrings that describe the affected behavior.
- Apply [test reuse and retirement](../../references/simplicity.md#test-reuse-and-retirement) when adding coverage or changing tested behavior.
- Do not broaden a local request into an architectural rewrite.
- Do not claim completion from code inspection alone.
- Do not commit, push, deploy, or mutate production unless explicitly requested.
- Prefer [isolate or handoff](../../references/context-management.md) over stuffing an oversized conversation.
- See [skill composition](../../references/skill-composition.md) and [context economics](../../references/context-economics.md).

## Verification

Follow [verification lifecycle](../../references/verification-lifecycle.md), including its [formal-check rules](../../references/verification-lifecycle.md#formal-checks-in-implementation-workflows). Decisions used here: `adequate-existing`, `scripts-sufficient`, `missing-path`, `mapped-change`.

- Reuse adequate verification, tests, scripts, or control docs. Do not invoke `create-verification-skill` when those already prove the change.
- Invoke `create-verification-skill` in application phase only for decision `missing-path`, inside this task's authorized scope. Discovery-only requests do not write files.
- Invoke `maintain-verification-skill` in task-scoped mode for decision `mapped-change`, including a new user-facing behavior the map does not yet list. Update the index and the affected entries. Do not start a full audit from this workflow.
- Invoke `create-formal-verification-skill` only when the task expressly names a formal check or proof target.
- A product defect found while creating or maintaining verification returns here. Do not change expected behavior to make it pass.
- Finish with `verify-change` after the last relevant edit.

## Done when

Acceptance criteria are met, each delegated implementation was reviewed before integration, the substantive integrated delta was reviewed, material findings were repaired or a concrete blocker remains, the task delta is scoped to the request and necessary supporting work, change-created leftovers are removed, and each completion claim has fresh relevant evidence or a clearly reported verification gap. Substantive work ends with one [completion report](../../references/protocols/completion-report.md) from this workflow.

## Neighbors

```text
Usually follows:              how
Often produces:               implementation; tdd cycle; verify-change
Escalate to:                  how, create-verification-skill, maintain-verification-skill
Avoid combining automatically with: arena, interrogate
```
