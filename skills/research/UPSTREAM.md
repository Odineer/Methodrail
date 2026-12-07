Origin: mattpocock/skills / skills/engineering/research
Import mode: adapted
Fidelity: upstream-preserved-with-extensions
Upstream revision: 72188b29f453b07d5759c56e303e1542cb1cea92
License: MIT (Copyright (c) 2026 Matt Pocock)

Methodrail changes:
- distinguished from how / why / observe
- background agent optional per host capabilities
- findings return in chat by default; persist only when the user asks, never to `.methodrail/knowledge/`
- cheap path: one obvious primary source stays in this context; spawn a child only for broad searches
- 2026-12-04: a child research agent starts with a fresh context, not a fork.
