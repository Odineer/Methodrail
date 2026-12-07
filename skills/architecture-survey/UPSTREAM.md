Origin: mattpocock/skills / skills/engineering/improve-codebase-architecture
Import mode: adapted
Fidelity: upstream-preserved-with-extensions
Upstream revision: 72188b29f453b07d5759c56e303e1542cb1cea92
License: MIT (Copyright (c) 2026 Matt Pocock)

Methodrail changes:
- bias toward current work / high-churn / real friction (already upstream; reinforced)
- glossary is project-native
- grilling uses grill-with-docs
- this skill owns codebase-wide discovery and selection; /simplify is the downstream executor for selected reductions
- Ponytail composed: reuse, native-capability, and unnecessary-layer candidates; rank by justified benefit and risk, not deleted lines (DietrichGebert/ponytail `356918eba965ee1eac64bd3a7f0dd02108350de5`). ponytail-audit is not shipped.
- parent `survey-only` returns candidates and evidence and stops before selection, grilling, and implementation; standalone survey, selection, grilling, and brief stay unchanged
- 2026-12-04: grill-with-docs and domain-modeling load together before the first grilling question. Upstream's fresh-context explore sub-agent not taken; Methodrail explores in this context.
