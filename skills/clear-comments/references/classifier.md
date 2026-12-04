# Comment classifier

Read the code around each entry before judging it. Classify only; do not edit files. Every reason names code inside the scope and states what the code does today.

## Categories

Pick exactly one per entry. Test them in this order and stop at the first match.

| Category | The entry... | Destination |
|---|---|---|
| `suppression` | disables a lint or type rule (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `noqa`, `# type: ignore`, and the like) | kept or fixed, by rule |
| `keep` | is on the [keep-list](../../../references/simplicity.md#comments) | stays in code |
| `tautology` | restates what the next line visibly does, narrates, or labels a section | deleted |
| `stale` | describes behavior, names, or plans the code no longer has | deleted |
| `constraint` | protects behavior a later change could break: `do not remove`, ordering, timing, a workaround that keeps something working | a type, test, lint rule, or verification journey |
| `decision` | records why one design was chosen over alternatives | a decision record, or deleted |
| `excuse` | justifies a shortcut in the project's own code: `fine for now`, `hack`, `TODO fix later`, `too risky to change`, reviewer quotes | deleted; the shortcut fixed or reported |
| `surprise` | explains confusing behavior in the project's own code | a rename, extraction, or type |

A gotcha in the project's own code is `surprise`, never `keep`. A gotcha forced by an external dependency, platform, vendor, or protocol is `keep`. A long justification that fits no keep-list clause is `excuse`.

`IMPORTANT`, `do not remove`, and `too risky` are signals, not verdicts. Trace the named symbol or call before choosing between `constraint` and `excuse`. If the protected behavior is live today, it is `constraint`.

When unsure whether a keep-list clause applies, choose a deleting category. When unsure whether the protected behavior still matters, choose `constraint`.

## Report

One line per entry:

```text
path:line	category	symbol	reason
```

`symbol` names the guilty identifier for `surprise`, `excuse`, `constraint`, and correctness `suppression` entries, and `-` otherwise. End with a count per category.
