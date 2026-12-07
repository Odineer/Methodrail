Origin: pstack / show-me-your-work
Import mode: adapted
Fidelity: upstream-preserved-with-extensions
Upstream revision: 8bfaf67c1ba86cbbbb066b8ab7e886e6594d093b
License: MIT (Copyright (c) 2026 Lauren Tan)

Methodrail changes:
- transcript audit is host-optional
- cross-model review degrades per host capabilities
- maps onto Methodrail decision-record semantics
- not mandatory for trivial work
- kept one-line rows and ADR non-override
- 2026-09-29: append-only header uses `>>` when the file is empty; `start` rows separate runs; audit supersedes instead of deleting rows
- 2026-12-04: cross-review uses another vendor's model, not merely another family. Model-speed text skipped.
