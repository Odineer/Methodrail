---
name: debug
description: "Debug broken, failing, flaking, or slow code, including network symptoms (packet loss, resets, timeouts), failures first seen in a manual live run, and a red test about to be dismissed as environmental. Build a red-capable loop before hypothesising. Not for feature work or pure how-questions."
---

# Debug

Find the mechanism before changing code. This skill owns the diagnosis loop and the fix workflow around it. Skip phases only when explicitly justified. A tight diagnosis loop costs less than speculative patching; do not profile or trace every bug.

Read the canonical domain glossary if one exists. Prefer documented start/doctor/drive commands over asking how the project runs. A test that fails in every run is not environmental until the project's documented known-environmental failures say so; check them first.

## Start

1. Capture the symptom, expected behavior, environment, revision, and available reproduction.
2. If a knowledge pointer is relevant, follow [knowledge reuse](../../references/knowledge/reuse.md). Apply [Verification](#verification) before inventing a reproduction path.

## Redact

Show commands, outputs, and captured artifacts. **Redact every secret first.** Build loops against env vars so credentials stay in the environment. If the redacted output is not enough, say so and ask the user.

## Iron rules

```text
NO FIXES WITHOUT A RED-CAPABLE LOOP AND A FALSIFIABLE ROOT-CAUSE CLAIM
```

Never jump from symptom to speculative patch. If you catch yourself reading code to build a theory before the loop exists, stop.

After three unsuccessful fixes for the same symptom, stop speculative patching. Reassess the reproduction, the oracle, the assumptions, the contract owner, and the architecture. Another fix requires a revised causal claim and new supporting evidence. That reassessment is not a fourth guess and not an automatic meeting. Ask only for a qualifying human decision, missing authority, or concrete unavailable access. See the [human-decision rule](../../references/decision-frontier.md#consequential-assumptions).

## Phase 1: Build a feedback loop

**This is the skill.** Everything else is mechanical. If you have a tight pass/fail signal for *this* bug, you will find the cause. If you don't, staring at code will not save you.

Spend disproportionate effort here. Be aggressive. Be creative. Refuse to give up.

### Ways to construct one, in roughly this order

1. Failing test at whatever seam reaches the bug
2. Curl / HTTP script against a running dev server
3. CLI invocation with a fixture input
4. Headless browser script that drives the UI
5. Replay a captured trace
6. Throwaway harness of a minimal subset
7. Property / fuzz loop
8. Bisection harness (`git bisect run`)
9. Differential loop (old vs new)
10. HITL bash script last resort — `scripts/hitl-loop.template.sh`

### Tighten the loop

- Faster (cache setup, skip unrelated init)
- Sharper (assert the specific symptom)
- More deterministic (pin time, seed RNG, isolate filesystem)

A 30-second flaky loop is barely better than no loop.

### Non-deterministic bugs

Raise the reproduction rate until it is debuggable. A 50% flake is workable; 1% is not.

### When you genuinely cannot build a loop

Stop. List what you tried. Ask for environment access, a redacted artifact, or permission to add temporary instrumentation. Do **not** proceed to hypothesise without a loop.

Phase 1 is done when you can name **one command** you have already run that is red-capable, deterministic (or high-rate), fast, and agent-runnable.

## Phase 2: Reproduce + minimise

Confirm the loop produces the failure the **user** described. Then shrink the repro until every remaining element is load-bearing.

## Phase 3: Hypothesise

Generate one or more ranked falsifiable hypotheses, proportional to the uncertainty. One strongly supported hypothesis is enough for a sharply reproduced failure. Competing plausible mechanisms need alternatives. Do not add filler theories.

> If X is the cause, then changing Y will make the bug disappear, or changing Z will make it worse.

Show the ranked list. Test them. Don't block on the user.

## Phase 4: Instrument

Each probe maps to a specific prediction. Change one variable at a time.

1. Debugger / REPL if the env supports it
2. Targeted logs at hypothesis boundaries, tagged `[DEBUG-<id>]`
3. Never "log everything and grep"

**Perf branch.** Establish a baseline measurement first. If the live mechanism is unclear, escalate to [observe](../observe/SKILL.md) or the live-instrumentation mode of [measure](../measure/SKILL.md). If a capture already exists, use its captured-artifact mode. If the work is metric-driven iteration, use its iterative-optimization mode.

When the error is deep in a call stack, use [root-cause-tracing.md](references/root-cause-tracing.md).

## Phase 5: Fix + regression test

Write the regression test **before the fix** when a correct seam exists. Use [tdd](../tdd/SKILL.md) for that seam. If no correct seam exists, that itself is the finding.

1. Turn the minimised repro into a failing test
2. Watch it fail. If you forced the red by mutating code or a fixture, `diff` against a pristine copy to prove the mutation landed before you trust it.
3. Apply the minimal fix at the owner of the violated contract. Fix caller misuse at the caller; fix a defective shared implementation there even if only one caller exposes it. Verify the reported path and relevant shared behavior.
4. Watch it pass
5. Re-run the Phase 1 loop against the original scenario
6. Remove imports, variables, and private helpers this fix made unused. Leave unrelated dead code. Do not start another diagnosis cycle. See [change-created cleanup](../../references/simplicity.md#change-created-cleanup) when the remaining-use check is not obvious.
7. If the fix reveals that a project-specific term, ownership rule, lifecycle, or invariant has changed, invoke [domain-modeling](../domain-modeling/SKILL.md) and update the canonical glossary from the verified behavior. Do not rewrite the glossary to excuse a defect against an unchanged domain contract. If the fix adds, changes, or removes user-facing behavior an existing map represents or should represent, invoke [maintain-verification-skill](../maintain-verification-skill/SKILL.md) in task-scoped mode and rerun the affected checks.
8. Complete the scope, review, and final verification below before claiming the bug is fixed.

Do not shotgun-edit. No bundled refactoring. See [defense-in-depth.md](references/defense-in-depth.md) after the root cause is known, and [condition-based-waiting.md](references/condition-based-waiting.md) when the bug was a race against a timeout.

## Phase 6: Scope, review, cleanup, and final verification

- Assess both scopes before review: **failure scope** — where else the supported root cause can occur; **fix scope** — which callers, behaviors, or invariants the fix could disturb. Invoke [blast-radius](../blast-radius/SKILL.md) when the fix touches shared behavior, crosses a boundary, or its impact remains uncertain. For a clearly isolated fix, a brief check citing code or existing test evidence is enough. Use the assessment to select proportionate regression checks and keep unproven safety assumptions explicit.
- For a substantive production-code fix, run [methodrail-review](../methodrail-review/SKILL.md) at the depth [rigor](../../references/rigor.md) selects. Rigor's review selection decides what is substantive. Diff size does not: a one-line fix can be substantive. Use [review-feedback](../review-feedback/SKILL.md) when received findings are disputed or materially ambiguous. Repair material findings here and reassess scope if those repairs change the impact. Do not restart diagnosis for an optional suggestion.
- Remove all `[DEBUG-...]` instrumentation and throwaway prototypes.
- Run [verify-change](../verify-change/SKILL.md) on the final tree, including the original reproduction and checks selected by the scope assessment. Ask only under the [human-decision rule](../../references/decision-frontier.md#consequential-assumptions), or when authority or a concrete input is actually missing.
- If later edits change relevant state, rerun the affected verification before claiming completion.
- State the correct hypothesis in the commit / PR message.
- Report reproduction, root cause, change, failure and fix scope, evidence, and residual uncertainty. A recurring failure mode may be a known-failure, regression test, or lint candidate. Do not auto-promote it.

## Verification

Follow [verification lifecycle](../../references/verification-lifecycle.md), including its [formal-check rules](../../references/verification-lifecycle.md#formal-checks-in-implementation-workflows). Decisions used here: `adequate-existing`, `missing-path`, `mapped-change`, `stale`.

- Reproduce with the existing verification procedure when it can drive the symptom.
- A failure to drive or inspect working behavior is a harness defect. Invoke [create-verification-skill](../create-verification-skill/SKILL.md) in application phase only for decision `missing-path`, or repair the harness under task-scoped `maintain-verification-skill`.
- A product defect keeps its expected behavior. Do not rewrite the oracle to match the bug.
- Do not start a full audit from this workflow.

## Constraints

- Do not use shotgun edits or change multiple variables without a reason.
- Keep local runtime actions isolated; do not mutate production.
- Preserve unrelated changes and avoid opportunistic refactors.
- `measure` is an escalation operator, not the default.
- See [rigor](../../references/rigor.md) and [skill composition](../../references/skill-composition.md).

## Done when

The failure is reproduced or bounded, its cause is supported by evidence, failure and fix scope are assessed with evidence and explicit uncertainty, a substantive code fix was reviewed, and the fix is verified against the reproduction plus proportionate regression checks selected by that assessment. This workflow emits one [completion report](../../references/protocols/completion-report.md). Leaves return their results here.

## Pressure resistance

These are not reasons to skip the loop:

| Excuse | Reality |
|---|---|
| "Issue is simple" | Simple issues have root causes too |
| "Emergency, no time" | Systematic diagnosis is faster than thrashing |
| "Just try this first" | First fix sets the pattern |
| "I'll write the test after" | Untested fixes don't stick |
| "Multiple fixes at once" | Can't isolate what worked |
| "I see the problem" | Seeing symptoms ≠ understanding root cause |
| "One more fix" after three unsuccessful fixes | Reassess with a new causal claim and new evidence |

## Escalation

```text
ordinary bug → this skill → tdd / verify-change
live runtime mystery → observe / measure (live instrumentation)
captured trace/profile → measure (captured artifact)
metric-driven optimization → measure (measured fix, iterative optimization)
```

## Neighbors

```text
Usually follows:              how
Often produces:               red-capable loop; named root cause; verify-change
Escalate to:                  observe, measure, tdd, blast-radius, methodrail-review, verify-change, create-verification-skill, maintain-verification-skill
Avoid combining automatically with: architect, wayfinder, arena
```

Reuse project control and known-failure knowledge when relevant. Prefer the project verification skill for reproduction.

A recurring failure mode may become a known-failure, regression test, lint, or type constraint. Do not auto-promote it.
