Origin: pstack / skills/no-comments
Import mode: adapted
Fidelity: concept-derived
Upstream revision: c742dd61706fbacc1b95f1a20b7b988cf096ce6c
License: MIT (Copyright (c) 2026 Lauren Tan)

Also informed by Matt Pocock's comment audit (tautology, excuse, stale, and decision-record categories; a comment ban enforced by lint with a ratchet) and his `no-comments` lint rule in mattpocock/cookout, which offers deletion as a suggestion rather than an autofix. No text or code was copied from either.

Methodrail changes:
- one `references/simplicity.md` keep-list owns what stays; this skill applies it to a scope
- no Comment Sicko persona; a fresh read-only classifier subagent where the host supports one
- Pocock's categories plus `surprise`, `constraint`, and `suppression` with one destination each
- a `constraint` is encoded before deletion; feature-map gotchas and verification journeys are an accepted guard; without an approved guard the constraint stays and is reported unenforced
- decision prose goes through the decision-record gate, not straight to an ADR
- directory and repository scopes clear one batch per change
- optional lint rule offered on approval, suggestion-only, with a falling baseline
- no poteto-mode, architect auto-run, or principle-* skill loads
- upstream deletes an unapproved constraint and reports it open; Methodrail keeps it reduced to the constraint, because a deleted guard comment is the riskiest removal
- compared with pstack no-comments and agents/comment-sicko.md at c742dd61706fbacc1b95f1a20b7b988cf096ce6c and at 2f87c854fe3e; the later revision changes only subagent-routing and trace wording
