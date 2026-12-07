---
name: measure
description: "Measure slow, expensive, leaking, or spinning behavior and tie every claim to evidence. Four modes: one measured fix, iterative optimization against a target, live-process instrumentation, and diagnosis from a captured trace. Not for ordinary source-level bugs."
when_to_use: Explicit request only, or an active parent skill names it. Measurement-driven work on slow or expensive behavior; ordinary diagnosis is debug.
disable-model-invocation: true
---

# Measure

You own the measurement story. Do not read source instead of measuring, and do not claim a win, a cause, or a fix from code inspection.

Pick one mode, then follow its playbook. Switch modes only when the evidence says to.

| Situation | Mode | Playbook |
|---|---|---|
| Slow, expensive, or high-latency; one fix tied to a measurement | one-off measured fix | [performance.md](references/performance.md) |
| Sustained improvement against a metric and a stop predicate | iterative optimization | [hillclimb.md](references/hillclimb.md) |
| Leak, spin, idle-but-busy, or intermittent glitch in a live process | live instrumentation | [runtime-forensics.md](references/runtime-forensics.md) |
| A trace, profile, heap snapshot, or spindump already exists | captured artifact | [trace-forensics.md](references/trace-forensics.md) |

## Rules for every mode

- Baseline before any change. A claim needs a baseline, a post-change measurement, the delta, and the artifact path.
- "Inconclusive" or a wrong-surface measurement is not a pass.
- Capture through the project control or verification skill. If the host has no runtime or browser tooling, say so and stop at the best source-plus-test bound. Do not invent runtime evidence. See [host capabilities](../../references/host-capabilities.md).
- Forensics modes deliver a cited diagnosis, not a fix, unless a fix was asked for.

## One-off measured fix

1. Capture a baseline trace or timing.
2. Use [how](../how/SKILL.md) to ground hypotheses. Try these mantras in order, cheapest first. A mantra earns an attempt only when the trace shows its signal. When an earlier mantra meets the target, stop: don't do it (elimination), don't do it again (caching), do it less (divide and conquer; batching is less overhead), do it later (lazy evaluation), do it when they're not looking (scheduling), do it concurrently (redundancy), do it cheaper (indirection).
3. Plan the fix from the trace. If it changes a public contract, module boundary, or ownership, [architect](../architect/SKILL.md) first. Crossing a function is not enough.
4. Capture a post-fix trace and verify each attempt before the next ([verify-change](../verify-change/SKILL.md)).

## Iterative optimization

```text
baseline → one change → measure → retain or revert → repeat
```

Never stack untested changes. Never optimize without a metric.

1. Ground the workload with `how`. Fix one metric, the better direction, and a checkable stop predicate.
2. Build the measurement harness, prove its sensitivity, and freeze it. Record the baseline and a green regression gate before any change.
3. Open a decision log via [decision-log](../decision-log/SKILL.md), one row per attempt. Each hypothesis names a specific mechanism.
4. Keep a change only if the metric moves past noise and the gate stays green; otherwise revert in full.
5. Push past the first plateau. Do not relax the predicate to declare victory. Stop when the predicate is met or the remaining ideas are marginal.

## Live instrumentation

Use when [debug](../debug/SKILL.md) cannot explain the mechanism from source and tests. Distinct from the captured-artifact mode (the capture already exists) and [observe](../observe/SKILL.md) (exercise a user path and record what happened).

1. Capture the live signal on the matching surface: CPU profile, heap snapshot, CDP trace. A real artifact, not a guess.
2. Reduce the artifact to the smoking gun. Parse large artifacts in a subagent when available; keep the reduced finding in the main thread.
3. Prove the mechanism before believing it. Inject cheap instrumentation on the running process when safe.
4. Map the finding back to source: file, symbol, the line that allocates or schedules.
5. Hand back the signal, the reduced finding, how you proved it, the source location, and artifact paths.

## Captured artifact

The capture exists; do not re-run it. Live capture is the live-instrumentation mode.

1. Identify the format and load it with a generic tool (DevTools or trace parser, text editor, heap tooling).
2. Transform the raw artifact into a queryable shape (a sqlite dump of samples, frames, or nodes) before reading.
3. Narrow to the cause: hot path, retainer chain, stuck thread.
4. Attribute to source. A frame with no source mapping is not yet a diagnosis.
5. Confirm against a paired capture when you have one. Without one, mark the finding as the strongest hypothesis the artifact supports.
6. Route back to `debug` or the measured-fix mode once the cause is known.

## Neighbors

```text
Ordinary diagnosis            → debug
User-path observation         → observe
Trail for iterations          → decision-log
Architecture bound            → architect
Must finish with              → verify-change
Must not                      → optimize without a metric, or silently turn forensics into a fix
```
