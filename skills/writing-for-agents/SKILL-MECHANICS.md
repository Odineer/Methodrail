# Skill mechanics

The skill-specific branch of [writing-for-agents](SKILL.md): what changes when the document is a skill (frontmatter, the invocation choice, and router skills). Everything else about writing it is the universal reference in `SKILL.md`.

Methodrail workflow skills are the lifecycle entrypoints. Do not create a competing global router.

## Invocation

`disable-model-invocation` controls **host discovery**, not whether an already-active skill may load another named skill.

### Host discovery

Two choices, trading the two loads:

- **Model-invoked** — omit `disable-model-invocation`. The host may load the skill from its `description` without the user naming it. Typing the name still works. The description is an always-loaded context pointer; write it for mixed-intent trigger branches.
- **Explicit** — set `disable-model-invocation: true`. The host must not load the skill from mixed intent or from the description alone. The description is human-facing. Zero autonomous discovery load.

Pick model-invocation when mixed-intent discovery must reach the skill. If the skill is expensive, or should appear only after a human or an already-active parent named it, make it explicit.

Methodrail already marks workflow entry skills and high-cost operators explicit. Do not silently flip those to model-invoked.

### when_to_use

`when_to_use` is the portable guard for the explicit choice, because some hosts (Z Code) ignore `disable-model-invocation` while others (Cursor) ignore `when_to_use`. Kilo Code ignores both and Kimi Code honors both; see [host capabilities](../../references/host-capabilities.md). It is not a second mechanism and never flips a skill's invocation on a host that enforces `disable-model-invocation`.

- Model-invoked skills do not need it: the description carries their triggers, and a restatement doubles the always-loaded cost where a host lists both fields. Put triggers and carve-outs first.
- Explicit skills open with `Explicit request only`, then the named-entry and active-parent conditions ([parent composition](#parent-composition)). Suggest-only skills open with `Suggest-only` and say to name it and wait.
- The value never contains `: `, so flat `key: value` frontmatter parsers keep it whole.

### Parent composition

An already-active skill loads a named skill when **its own procedure** says to and the procedure's conditions match. That is **workflow-callable**, not host discovery. `disable-model-invocation` does not mean "only a human typing the name may ever cause this skill to run."

A human-started workflow may therefore load listed explicit skills on the path that justifies them: `/develop` → `wayfinder` / `architect` / `prototype`; `/methodrail-init` → `create-verification-skill` in discovery mode before confirmation and in application phase after it. `/develop`, `/debug`, and `/simplify` load `create-verification-skill` or task-scoped `maintain-verification-skill` only when [verification lifecycle](../../references/verification-lifecycle.md) selects them. Those workflows load `maintain-formal-verification-skill` only for an existing formal check whose recorded coverage the task touches, and `create-formal-verification-skill` only for an express formal target. `/simplify` does not create a formal check from generic refactor intent. `verify-change` may consume a formal result and does not create or audit one. `/maintain-project` may load `architecture-survey` in `survey-only` phase, and `maintain-verification-skill` or `maintain-formal-verification-skill` only when it names both action and coverage. A read-only audit cannot load verification application. `catch-up` stays explicit and does not resume the work. Making a skill workflow-callable does not change `disable-model-invocation`.

**Suggest-only** is a stricter explicit skill: the active skill names it and waits for the user to invoke it. `interrogate` is suggest-only.

Shared reference that two explicit skills both need can live in neither. Push it to a Methodrail `references/` file any skill can point at.

## Splitting by invocation

Split off a model-invoked skill when you have a distinct leading word that should trigger it from mixed intent. You pay context load for the new always-loaded description, so that independent host discovery has to be worth it. Parent composition does not require flipping a skill to model-invoked.

## Naming rules

Enforced by `src/skill-naming.ts` and `npm run validate`.

1. **Plain names by default.** Use the `methodrail-` prefix only when a host without namespacing reserves the plain name (today only `review` on Cursor, hence `methodrail-review`), or when the skill operates on Methodrail itself (`methodrail-init`). Claude Code already shows every skill as `methodrail:<name>`. An allowlist in code records the reason for each prefixed name.
2. **The name is the intent word.** It is the word a user or agent would use for the intent, and a model-invocable description starts with that word or names it in its first clause. A crowded listing can drop the description and leave only the name. Keep a model-invocable description at 300 characters or less.
3. **No near-synonyms among model-invocable skills.** Similar names misroute more than a large catalogue does.
4. **Keep established upstream terms that carry meaning:** tdd, blast-radius, wayfinder, grill-with-docs, arena, swarm, interrogate.
5. **Short enough to type:** 20 characters at most. The verification family and `refresh-model-routing` are over by recorded decision; new names are not.
6. **Don't prefix to avoid third-party collisions.** Rely on host namespacing where it exists, and document overlaps. A shipped name that a non-namespaced host reserves fails validation. On a namespaced host (Claude Code) a collision is a documentation requirement: `docs/install.md` must show the `/methodrail:<name>` form. The per-host list is in [host capabilities](../../references/host-capabilities.md#reserved-skill-names).
7. **A skill's first prose mention of another skill is a relative link,** `[swarm](../swarm/SKILL.md)`, so any agent on any host can open it, including an explicit-only skill the Skill tool refuses. Later mentions stay plain names. Fenced blocks and headings do not count as mentions.

## Router skills

When explicit skills multiply past what a human can remember, a **router skill** names the others and when to reach for each. Methodrail's routers are the native workflow skills: `methodrail-init`, `develop`, `debug`, `simplify`, `methodrail-review`, `maintain-project`.

Do not add `ask-matt`, `poteto-mode`, or `using-superpowers`. Do not let `wayfinder` or `architect` become global routers.

A router follows its procedure: load a listed skill when that procedure's conditions match, including explicit skills that are not suggest-only. Keep expensive explicit skills off the cheap path. Host discovery of those explicit skills stays off.

## Methodrail evals

A Methodrail skill is not done when the prose looks good.

```text
Observed recurring agent failure
        ↓
Does Methodrail already solve it?
        │
        ├── yes → improve/eval existing capability
        │
        └── no
             ↓
Does proven upstream work solve it?
        │
        ├── yes → adopt/adapt
        │
        └── no → design a new skill
             ↓
write using writing-for-agents principles
             ↓
baseline behavior
             ↓
skill-enabled behavior
             ↓
pressure cases where relevant
             ↓
ship only when behavior improves
```
