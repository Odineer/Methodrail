# Parallel review

The parallel procedure for [methodrail-review](../SKILL.md) step 4.

The review owner uses [swarm](../../swarm/SKILL.md) when two or more read-only review assignments have enough independent work to justify parallel passes, or when the user asks for parallel review and the scope supports it. Assign by axis, or by stable diff slice for a large axis. Give workers the same captured diff and [review packet](../../../references/protocols/review-packet.md), including relevant working-tree changes. Each worker completes its assigned pass directly and returns its coverage, findings with path and line evidence, and gaps.

The review owner covers shared contracts, interactions across slices, and any uncovered assignment. Reconcile findings into the three axes and report each issue once. Run the passes locally when the host lacks subagents. If the host cannot provide the requested independence, state that limitation. During per-slice implementation review, local passes can proceed while other workers finish.
