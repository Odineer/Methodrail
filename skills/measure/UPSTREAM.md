Phase 4.2 merged four pstack-derived skills into `measure`. Each section keeps its origin record; the playbooks live under references/ unchanged.

Fidelity: concept-derived

## performance (references/performance.md)

Origin: pstack / poteto-mode/playbooks/perf-issue.md
Import mode: adapted
Upstream revision: c742dd61706fbacc1b95f1a20b7b988cf096ce6c
License: MIT (Copyright (c) 2026 Lauren Tan)

Methodrail changes:
- portable skill wrapper named performance
- measurement-first; hillclimb for iterative loops
- architect only for public-contract / module-boundary / ownership changes, not any function hop
- Cursor model roles centralized in references/host-capabilities.md as of 4b4d98e
- 2026-10-27: hypotheses try seven mantras cheapest-first and stop when an earlier mantra meets the target. Existing family sentences stay under those mantras. Did not import benchmark-checklist.

## hillclimb (references/hillclimb.md)

Origin: pstack / poteto-mode/playbooks/hillclimb.md
Import mode: adapted
Upstream revision: c742dd61706fbacc1b95f1a20b7b988cf096ce6c
License: MIT (Copyright (c) 2026 Lauren Tan)

Methodrail changes:
- portable skill wrapper
- decision log via decision-log
- Cursor model roles centralized in references/host-capabilities.md as of 4b4d98e
- 2026-10-27: the frozen harness prints an error count and a work count. Perf hypotheses follow performance mantra order, not that playbook's stop rule. Did not import benchmark-checklist.

## runtime-forensics (references/runtime-forensics.md)

Origin: pstack / poteto-mode/playbooks/runtime-forensics.md
Import mode: adapted
Upstream revision: 46125561306434d8a1d7745d540d8932ab0cd2a2
License: MIT (Copyright (c) 2026 Lauren Tan)

Elevated from a poteto-mode playbook to a Methodrail escalation skill. poteto-mode is not imported as a control plane.

Methodrail changes:
- portable skill wrapper; playbook retained as reference
- compose with observe and debug
- host/runtime-tool degradation

## trace-forensics (references/trace-forensics.md)

Origin: pstack / poteto-mode/playbooks/trace-forensics.md
Import mode: adapted
Upstream revision: 46125561306434d8a1d7745d540d8932ab0cd2a2
License: MIT (Copyright (c) 2026 Lauren Tan)

Methodrail changes:
- portable skill wrapper
- distinct from runtime-forensics
