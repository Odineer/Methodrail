---
name: clear-comments
description: "Clear comments from a selected scope. Classify every comment and docstring, delete what the code already says, and move each surviving reason to the code, a check, a decision record, or a feature-map gotcha. Run only when explicitly requested or called by a workflow."
when_to_use: Explicit request only (/clear-comments), or an active parent skill names it. Clears comments across a selected scope and encodes protective prose before deleting it.
disable-model-invocation: true
---

# Clear comments

Apply the [comment rule](../../references/simplicity.md#comments) to a whole scope. A comment leaves the code only after whatever it protected has a stronger home.

## Scope

Use the caller's files or diff. Otherwise use the current diff against the base branch, default `main`, including the working tree. For a directory or repository request, count candidates per directory, then clear one batch per change, largest-yield first. Report the remaining batches as open.

## Steps

1. Locate the decision-record home (`docs/adr/` or `.methodrail/knowledge/decisions/`), the project verification skill and its feature map, and the lint and type configuration. Done when each [category](references/classifier.md#categories) has a known destination or a noted gap.
2. Inventory every comment, docstring, and lint or type suppression in scope. Prefer the language parser or linter over text search. Done when the inventory has a location and full text for each entry.
3. Classify each entry with [classifier.md](references/classifier.md). When the host supports subagents, give a fresh read-only subagent the scope and that file, and let it classify without the authoring context. Otherwise classify here. Done when every entry has exactly one category and a one-line reason.
4. Audit the classification. Reject a deletion of a keep-list entry, a reason that misstates the code, and a `constraint` downgraded to `excuse` without a trace. Before accepting a thin `IMPORTANT`, `do not remove`, or `do not change` entry, trace the named symbol or run [why](../why/SKILL.md) on it. Reclassify rejected entries yourself; rerun the subagent only when more than a few are wrong.
5. Dispose of each entry by category:
   - `keep` — leave it. Trim it to the keep-list claim if it also narrates.
   - `tautology`, `stale` — delete.
   - `surprise` — make the code say it: rename, extract, or type the named symbol, then delete. A reshape beyond a local edit becomes an open [simplify](../simplify/SKILL.md) target that names the symbol.
   - `excuse` — delete. Fix the shortcut it defends when the root cause is in scope and small; route a behavior change to [debug](../debug/SKILL.md) or [develop](../develop/SKILL.md). Otherwise report the symbol and the shortcut as open work.
   - `constraint` — encode before deleting. Pick the cheapest guard on the [structural-enforcement](../../references/structural-enforcement.md) ladder: type or API shape, test, lint rule, or, for user-facing behavior, a feature-map `Gotchas` entry plus a journey that fails without the workaround through task-scoped [maintain-verification-skill](../maintain-verification-skill/SKILL.md). Offer the guard and wait for approval in an interactive run; an unattended run needs caller pre-approval. Without an approved guard, keep the comment reduced to the constraint itself and report it as unenforced.
   - `decision` — apply the [decision-record](../../references/protocols/decision-record.md) test. If it passes, draft the record, wait for approval, and replace the comment with a one-line link. If it fails, the history already lives in version control: delete.
   - `suppression` — read the suppressed rule. Keep it when the rule is faulty, pedantic, or style-only. For a correctness or safety rule, remove the suppression and fix the code, or report it open with the guilty symbol.
6. Verify with the project's lint, typecheck, and tests, plus the verification skill for any feature whose comments or guards changed. Before removing a docstring, confirm no API docs, doctests, generated help, or runtime introspection read it. Inspect the delta: comment hunks change only prose; code hunks belong to a reshape, fix, or guard. Follow [verification lifecycle](../../references/verification-lifecycle.md) and use [verify-change](../verify-change/SKILL.md) before claiming done.
7. Report with the [completion report](../../references/protocols/completion-report.md): counts per category, comments deleted, guards added, decision records drafted, reshape targets, unfixed excuses, unenforced constraints, and remaining batches.

## Keeping comments out

When the user wants the result to hold, offer a lint rule that reports every comment outside the keep-list, offers deletion as a suggestion only, and starts from a baseline count that may only fall. Add it only on approval. Do not ship it as an autofix: a flagged comment may be a decision record bound for its home.

## Constraints

- Delete only prose and code this run reshapes, fixes, or guards. Leave adjacent cleanup to `simplify` or [maintain-project](../maintain-project/SKILL.md).
- Never reword an excuse into a shorter excuse. A kept entry states a keep-list claim or a constraint, not a justification.
- Doubt about whether a keep-list clause applies deletes the comment. Doubt about whether the behavior it protects still matters routes the entry to `constraint`.

## Neighbors

```text
Usually follows:              a request to clear comments; maintain-project comment findings
Often produces:               deletions; guards; decision records; open reshape targets
Escalate to:                  why, simplify, maintain-verification-skill, verify-change
Avoid combining automatically with: develop, architect
```
