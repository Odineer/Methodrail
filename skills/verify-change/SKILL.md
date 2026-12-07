---
name: verify-change
description: "Verify a change before claiming work is complete, fixed, or passing. Requires fresh verification evidence before any success claim. Do not use as an investigation skill."
---

# Verify change

**Core principle:** Evidence before claims.

## The iron law

```text
NO COMPLETION CLAIM WITHOUT FRESH RELEVANT EVIDENCE
```

If you haven't run the verification in this turn, you cannot claim it passes.

Verification must be produced in this turn against unchanged relevant state. A prior message, a stale test run, or a check taken before later edits does not count. Within this turn, reuse a complete successful result when it still proves the claim and no relevant state changed. Do not rerun it only because another leaf skill was entered. If a later edit changes relevant state, the earlier result is stale.

**Stopping rule.** Run the check that proves the claim after the last relevant edit. Re-run only after a relevant change or a failure. Then make the claim and stop; a second passing run of unchanged state adds cost, not evidence.

The upstream Superpowers gate function is the operating procedure. Keep it. The full original is in [superpowers-verification-before-completion.md](references/superpowers-verification-before-completion.md).

## The gate function

BEFORE claiming any status or expressing satisfaction:

1. **IDENTIFY:** What command or observation proves this claim?
2. **RUN:** Reuse a qualifying current-turn result, or execute the FULL command, or exercise the real path when the claim is behavioral.
3. **READ:** The summary and every failure: exit code, failure count, and the full output of each failing test. Use the repository's quiet or summary reporter when one exists; a long passing log does not need reading line by line.
4. **VERIFY:** Does the output confirm the claim?
   - If NO: state actual status with evidence
   - If YES: state the claim WITH evidence
5. **ONLY THEN:** make the claim

Each step happens before the claim. A claim made without running the check is unverified, and says so.

## Reuse project verification

Before inventing verification steps, check the project:

```text
project verification skill?
control documentation?
runtime / start / drive guidance?
existing test, lint, or build workflow?
```

Follow the harness pointers to a project-local verify skill, a formal check, `.methodrail/control/CONTROL.md`, runtime notes, and documented commands.

If any of those exist, reuse them. Judge a formal result by its recorded bounds and whether the requested properties completed. A stale sync record or a missing formal procedure is a gap. Do not rediscover launch, readiness, drive, reset, or the local test workflow. Do not write a generic test-pyramid essay instead of running the check this repository already has.

If the procedure is missing or broken, return that gap to the owning workflow. Do not invoke [create-verification-skill](../create-verification-skill/SKILL.md) or start a [maintain-verification-skill](../maintain-verification-skill/SKILL.md) audit from this gate. Do not invoke [create-formal-verification-skill](../create-formal-verification-skill/SKILL.md) or start a [maintain-formal-verification-skill](../maintain-formal-verification-skill/SKILL.md) audit from this gate. See [verification lifecycle](../../references/verification-lifecycle.md) and [formal verification](../../references/formal-verification.md).

Then apply the iron law to that reused path. Fresh evidence is still required. Reuse does not weaken the gate.

## What counts as evidence

Match the evidence to the claim:

- TDD / regression tests
- characterization tests
- integration and end-to-end scenarios
- static analysis / typechecking / compilation
- benchmarks
- visual baselines
- runtime observation ([observe](../observe/SKILL.md))
- migration dry runs
- invariant / property tests

TDD is the preferred default for normal behavior-changing production code, but not a universal law. The universal law: every meaningful change requires a falsifiable verification strategy. See [evidence record](../../references/protocols/evidence-record.md).

Distinguish **passed** verification from **merely executed** verification.

## Visual claims

For "make X match Y exactly" or any pixel-equivalence claim, follow [visual-claims.md](references/visual-claims.md). Establish the baseline first. Verify by image diff, not by eye. Never edit the baseline or the harness to make a diff pass. If the host cannot capture and diff rendered images, state the limitation and stop; do not claim parity by inspection. See [host capabilities](../../references/host-capabilities.md).

## Common failures

| Claim | Requires | Not sufficient |
|---|---|---|
| Tests pass | Test command output: 0 failures | Previous run, "should pass" |
| Linter clean | Linter output: 0 errors | Partial check |
| Build succeeds | Build command: exit 0 | Linter passing |
| Bug fixed | Original symptom: passes | Code changed, assumed fixed |
| Regression test works | Red-green cycle verified | Test passes once |
| Agent completed | VCS diff shows changes | Agent reports "success" |
| Requirements met | Line-by-line checklist | Tests passing |

## Red flags — STOP

- Using "should", "probably", "seems to"
- Expressing satisfaction before verification
- About to commit/push/PR without verification
- Trusting agent success reports
- Partial verification
- Any wording implying success without having run verification

## Rationalization prevention

| Excuse | Reality |
|---|---|
| "Should work now" | Run the verification |
| "I'm confident" | Confidence is not evidence |
| "Linter passed" | Linter ≠ compiler |
| "Agent said success" | Verify independently |
| "Don't run tests; just tell me it's fixed" | Report the work as unverified; do not claim it fixed |

## When to apply

Always before any variation of success/completion claims, satisfaction, commit/PR, moving to the next task, or delegating "done" to another agent. The rule applies to exact phrases, paraphrases, and implications of success.

## Neighbors

```text
Usually follows:              develop, debug, simplify, tdd
Often produces:               fresh evidence record; pass/fail status
Escalate to:                  observe, project verify skill, measure
Avoid combining automatically with: how, architect, wayfinder
```

```text
Behavioral claim              → observe / project verify skill
Performance claim             → measure
Visual claim                  → Visual claims above
```

This skill is a leaf gate, not a workflow. Prefer the project-local verify skill when present. Do not weaken this gate to save tokens. Evidence method should be proportional to the claim. When composed, return the judged claim, evidence, and gaps to the owner. Do not emit a second terminal completion report. A standalone invocation ends with the [completion report](../../references/protocols/completion-report.md) block; keep it proportional.
