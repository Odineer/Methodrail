# Smell baseline

Guides the Maintainability pass in [methodrail-review](../SKILL.md) step 4.

Use the **smell baseline** (Fowler, *Refactoring*, ch.3) to guide this pass. Two rules:

- **The repo overrides.** A documented repo standard always wins.
- **Always a judgement call.** Each smell is a labelled heuristic, never a hard violation. Skip anything tooling already enforces.

Smells: Mysterious Name, Duplicated Code, Feature Envy, Data Clumps, Primitive Obsession, Repeated Switches, Shotgun Surgery, Divergent Change, Speculative Generality, Message Chains, Middle Man, Refused Bequest.
