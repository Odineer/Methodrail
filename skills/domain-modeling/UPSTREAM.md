Origin: mattpocock/skills / skills/engineering/domain-modeling
Import mode: adapted
Fidelity: upstream-preserved-with-extensions
Upstream revision: 72188b29f453b07d5759c56e303e1542cb1cea92
License: MIT (Copyright (c) 2026 Matt Pocock)

Methodrail changes:
- glossary location is project-native: prefer existing CONTEXT.md / domain docs; update existing knowledge/domain.md only if it is already the glossary; never create a new untyped knowledge file
- do not force CONTEXT.md or GLOSSARY.md
- 2026-09-29: recognize GLOSSARY.md and GLOSSARY-MAP.md as existing canonical names; lazy create stays project-native
- integrate Methodrail knowledge model and decision frontier
- added Methodrail behavioral evals
- 2026-12-04: ADRs drop the Status option; a changed decision gets a new ADR that lists the old approach under Considered Options, and the old ADR is deleted. Typed decision notes keep the knowledge lifecycle. Glossary definitions bold other terms. Multiple contexts link to Fowler's bounded context.
