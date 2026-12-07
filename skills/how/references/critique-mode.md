# Critique mode

The critique procedure for [how](../SKILL.md). Run it only after the explain flow is complete.

```text
Explain first
        →
Independent critique
        →
Architecture concerns
        →
Tradeoffs
        →
Judgment
```

## Step 1. Explain first

Run the full explain flow in [how](../SKILL.md). You must understand the architecture before critiquing it.

## Step 2. Independent critique

After the explanation is complete, obtain independent critiques when the host supports it. Prefer diverse model families if the host can select models. Otherwise use independent agent contexts, or say that independent multi-model critique is unavailable.

Each critic gets the explanation, relevant file paths, [critic-prompt.md](critic-prompt.md), and [critique-rubric.md](critique-rubric.md).

## Step 3. Architecture concerns

Collect structural issues: wrong boundaries, dishonest data models, coupling that will block change, complexity that does not earn its keep. Ignore line-level nits.

## Step 4. Tradeoffs

For each surviving concern, say what the current design buys and what it costs. Do not recommend a rewrite without showing the problem.

## Step 5. Lead judgment

Categorize findings:

- **Act on.** Architectural problems worth fixing now
- **Consider.** Real concerns, cost/benefit unclear
- **Noted.** Valid observations, low priority
- **Dismissed.** Wrong, missing context, or style preference

Present the explanation first, then the critique. Someone who just wants to understand the system shouldn't wade through critique.
