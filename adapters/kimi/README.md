# Kimi Code adapter

The root `skills/` directory is Methodrail's source of truth. Kimi Code loads
that tree from `.kimi-plugin/plugin.json`, and the manifest's
`systemPromptPath` injects the projected family invariant into the system
prompt while the plugin is enabled. Do not copy skill bodies into this
adapter.

`AGENTS.md` in this folder is the projected family invariant plus Kimi Code's
skill-namespace note. Do not edit it by hand; change
`references/methodrail-family-invariant.md` and run `npm run project-hosts`.

## Install

Plugin (skills plus the system-prompt projection):

1. In Kimi Code, run `/plugins install https://github.com/Odineer/Methodrail`.
   A branch, tag, or commit URL pins a revision; a local directory path
   installs this checkout.
2. Run `/reload` or start a new session.
3. Run `/skill:methodrail:methodrail-init`.

Kimi Code copies each install into `$KIMI_CODE_HOME/plugins/managed/methodrail/`
and always runs from that managed copy. Editing this checkout after installing
has no effect; reinstall to pick up changes.

Skills only, without the plugin: symlink each `skills/<name>` directory into
`~/.kimi-code/skills/` (or `.kimi-code/skills/` for one workspace) and append
`adapters/kimi/AGENTS.md` to workspace `AGENTS.md` or `~/.kimi-code/AGENTS.md`.
Do not paste that block again when the plugin is enabled; the plugin already
injects it.

Also symlink `references/` and `templates/` next to that skills root
(`~/.kimi-code/references`, `~/.kimi-code/templates`, or under `.kimi-code/`
for one workspace). Skills link shared files as `../../references/<file>` and
`../../templates/<file>`, which resolve next to the skill root — without those
symlinks the repo-root links are dead. For a workspace-local skill root, point
the symlinks back at this checkout.

Kimi Code also scans `~/.agents/skills/` and workspace `.agents/skills/`. If a
Codex install already put Methodrail there, Kimi Code already sees those
skills: add only the instruction block. Symlink into one root only — two roots
create duplicate entries. The plugin install is separate: its skills stay
qualified `methodrail:<name>`, so they do not shadow a bare-name copy, but do
not run both or every workflow appears twice.

## Explicit skills

Kimi Code reads `disable-model-invocation` (its `disableModelInvocation`) and
`when_to_use` (its `whenToUse`) from skill frontmatter, so the explicit
invocation guard reaches the model from the shipped skills themselves. Unlike
Kilo Code, this adapter projects no skill list.

Skills are invoked as `/skill:<name>`, not bare `/<name>`. Under the plugin
install every skill is qualified: `/skill:methodrail:develop`. A bare name
never resolves to a plugin skill.

There is no session hook. `systemPromptPath` covers the injection the Claude
Code and Z Code installs do through `hooks/hooks.json`, so that hook stays
theirs alone.

## What stays on Cursor

Cursor Task, AskQuestion, browser tools, model slugs, and the session ledger
do not carry over. Use the Kimi Code row in
[host capabilities](../../references/host-capabilities.md#kimi-code).

## Model controls

Parent strategy is `default`. Kimi Code sets the session model in
`~/.kimi-code/config.toml` (`default_model` plus the `models` alias table) or
per session with `/model`; agent files ignore a `model` field. Do not write
Cursor slugs or Claude aliases there on Methodrail's behalf, and do not set
`model` on a portable Methodrail skill. A listed model id is not proof it ran.

## Evidence

Kimi Code support follows Kimi Code's documentation (kimi.com/code/docs) and
source (MoonshotAI/kimi-code), checked 2026-11-26. The manifest and projection
run under `npm run check`. No live Kimi Code session has run, so make no
behavior claim from it.
