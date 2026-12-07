---
name: architecture-survey
description: "Architecture survey: orchestrate a codebase-wide improvement survey: scan active, high-churn code, classify delete vs deepen vs preserve vs reject, help select a candidate, and produce a refactor brief. Use when the user asks to find, rank, or choose architecture improvements across a codebase. Do not use to implement an already-selected refactor or for speculative cleanup of quiet code."
when_to_use: Explicit request only, or maintain-project names it in survey phase. Finds, ranks, and helps choose architecture improvements codebase-wide; not for executing an already-selected refactor.
disable-model-invocation: true
---

# Architecture survey

Surface architectural friction. Ask two questions, in order:

1. Does the module earn existence? If deleted, does complexity vanish or reappear across callers?
2. If it earns existence, is it deep enough?

Call [codebase-design](../codebase-design/SKILL.md) for the vocabulary (**module**, **interface**, **depth**, **seam**, **adapter**, **leverage**, **locality**). Do not copy that glossary here. Use the project's canonical glossary for domain names.

This skill owns portfolio-level discovery and selection across the codebase. [/simplify](../simplify/SKILL.md) executes authorized reductions from this survey, including selected batches.

## Parent phase

Standalone invocation keeps the process below: survey, candidate selection, grilling, and a refactor brief.

A parent may request `survey-only`. Run Explore and the four-way classification, return the candidates and their evidence, and stop. Do not ask which candidate to explore. Do not start the grilling loop, a refactor brief, or implementation.

An already-selected complex structural item may use [grill-with-docs](../grill-with-docs/SKILL.md), [domain-modeling](../domain-modeling/SKILL.md), and `codebase-design` when the seam or the verification path is still uncertain. A local obvious repair does not restart this survey or the grilling loop.

## Process

### 1. Explore

**Scope before you scan.** Weight recently changed code and current work.

- If the user named a module, subsystem, or pain point, take it.
- Otherwise walk commit history for hot spots. If changes are scattered, widen the net.
- Follow evidenced duplication or overlap across feature boundaries. Check apparently unused paths and dependencies for remaining callers, exports, registrations, and tooling use.
- Stop exploring quiet or unrelated code unless there is concrete evidence of cost or the user scoped it in.

Read the glossary, ADRs, typed notes, and verification features in the area first. Then walk the code. For each candidate collect:

- recent or current-work relevance
- repeated navigation or caller burden
- defects, review friction, or testability evidence when available
- interface leakage and expected interface reduction
- caller list and blast radius
- related project knowledge and ADRs
- existing verification and characterization gaps
- reuse of an existing helper or project pattern
- native/stdlib capability that already satisfies the semantics
- unnecessary layer: wrapper that only delegates, speculative flexibility, or a dependency the platform already covers

Classify:

- **delete/consolidate** — pass-through; deletion removes complexity
- **deepen** — earns a seam but the interface is still too wide, leaky, or hard to test
- **preserve** — already deep; high churn is not a reason to rewrite it
- **reject** — quiet speculative cleanup, or a one-adapter hypothetical seam

Reuse, native-capability, and unnecessary-layer notes feed those four classes. Rank by justified benefit and risk, not by deleted lines. A justified contract or test seam is not a delete candidate. See [simplicity](../../references/simplicity.md).

Do not edit source during the survey.

### 2. Present candidates

Default presentation is Markdown in the conversation. Generate HTML only when several relationships materially benefit from a visual. Write optional HTML to the OS temp directory: `$TMPDIR/architecture-review-<timestamp>.html` (fallback `/tmp`, or `%TEMP%` on Windows). Do not commit survey reports. If you generate HTML, inspect the rendered file before presenting it. See [HTML-REPORT.md](references/HTML-REPORT.md).

Each candidate names friction with evidence, current vs proposed interface, callers, behavior to preserve, verification baseline or gap, related knowledge, expected locality/leverage gain, and recommendation strength:

- `Strong` — demonstrated recurring friction, a credible smaller interface, and an honest verification path
- `Worth exploring` — real friction, but the seam or verification path remains uncertain
- `Speculative` — plausible improvement without enough usage, churn, or evidence to justify implementation

A UI candidate without a visual baseline, or a candidate with no credible verification route, cannot be `Strong`.

If a candidate contradicts an active ADR, only surface it when friction is real enough to reopen the ADR through the [decision-record](../../references/protocols/decision-record.md) gate.

End with a top recommendation. Ask which candidate to explore. Do not propose detailed interfaces yet.

### 3. Grilling loop

Once the user picks a candidate, load `grill-with-docs` and `domain-modeling` together before the first question. Walk constraints, the deepened or deleted module, the seam, and which tests survive, updating the glossary as terms crystallise. Use `codebase-design` / design-it-twice to explore alternative interfaces.

### 4. Refactor brief

After grilling, return a compact brief:

- evidence-backed friction statement
- current and proposed interface
- caller list and blast radius
- behavior and public contracts to preserve
- baseline verification route and missing characterization
- related ADRs, typed notes, and feature-map entries
- unresolved choices
- route to `/simplify` when the selected change removes avoidable code or complexity while preserving behavior. Use [/develop](../develop/SKILL.md) for intentional behavior changes and [to-spec](../to-spec/SKILL.md) / [to-tickets](../to-tickets/SKILL.md) when larger structural work needs a delivery plan

Log the selection in TSV only when [decision-log](../decision-log/SKILL.md) is already justified. Offer an ADR only through the three-part gate.

## Neighbors

```text
Vocabulary                    → codebase-design
Chosen candidate              → grill-with-docs
Selected reductions           → /simplify
Parent survey-only            → return candidates and stop before selection
```
