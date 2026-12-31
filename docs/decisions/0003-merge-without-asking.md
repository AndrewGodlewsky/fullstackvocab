# 0003: Merge proven work without asking

- **Status:** accepted
- **Date:** 2026-12-31

## Context

[Decision 0001](0001-project-workflow.md) made every merge wait for the owner,
and agents committed or opened pull requests only when asked. Merging to `main`
publishes `site/` to https://fullstackvocab.com. The owner wants finished, proven
work to go ahead without waiting.

## Options considered

- **Keep asking every time:** the owner can stop a mistake before it is live, but
  all finished work waits.
- **Merge when proven:** work goes ahead once every criterion is met, the GitHub
  check passes and an independent review has no open findings. The owner may not
  see it before it is live.
- **Merge at a [trust score](../workflow/trust-score.md) of 4 or more:** waits
  even less, but a 4 still has open minor findings, and they would go live.

## Decision

Merge when proven. The owner approved this rule on 2026-12-31. Its full text,
with what agents must still ask about, is in the workflow under
[Finish and merge without asking](../workflow/README.md#finish-and-merge-without-asking).
On the same day the owner also approved two points there: asking only once about
a risky change that an approved plan names, and merging approved plans without
asking after a review and the GitHub check.

It replaces only the merge rule in 0001. It does not cover hub packages or the
planned monthly pipeline, which needs its own decision record.

## Consequences

- **Good:** Finished, proven work does not wait for the owner.
- **Good:** The owner still decides plans, matters of taste and risky changes.
- **Bad:** The owner may first see a mistake when it is live. It is undone with a
  pull request that reverts it.
- **Good:** GitHub blocks a merge to `main` unless the `check` job passed. The
  owner approved this setting on 2026-12-31.
- **Bad:** GitHub does not require the review or the met criteria. Those rely on
  agents following the rule.

## Revisit when

- A mistake that the owner would have stopped goes live.
- The monthly pipeline is ready to publish by itself.
