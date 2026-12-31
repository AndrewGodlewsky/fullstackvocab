# Brief: finish and merge without asking

Plan approved in chat on 2026-12-31. The coordinator proposed the rule quoted
below and the owner answered "yes to all".

## Goal
Any agent working here commits, opens a pull request and merges finished, proven
work without asking the owner, and knows exactly when it must still ask.

## Context
- The current rule says the opposite: `AGENTS.md` (Workflow and Working rules),
  `docs/workflow/README.md` (the sizes section, the roles table, steps 6 to 8,
  the example), `docs/workflow/trust-score.md` (opening paragraph) and
  `docs/decisions/0001-project-workflow.md`.
- Merging to `main` publishes `site/` to https://fullstackvocab.com, by
  `.github/workflows/deploy.yml`.

## Decisions already made
The rule the owner approved, word for word:

> When work is finished, commit it, push it and open a pull request without
> asking. Merge it without asking when every criterion is met, the GitHub check
> passes and an independent review has no open findings. Merging to `main`
> publishes the site.

Still stop and ask the owner about:
1. Plans, before anything is built.
2. Matters of taste, such as designs or whether entries are useful.
3. Risky changes: spending money, new dependencies, keys and access, collecting
   visitor data, deleting things that are hard to get back, or changing these
   rules.
4. Anything that fails a check or review and cannot be fixed in two tries.

What follows from it:
- In trust score terms, only a 5 can be merged without asking. A score alone is
  still not enough: the check must pass too. A 4 has open minor findings, so fix
  them or ask.
- A tiny change can be merged without asking only if it also had an independent
  review. It needs no brief or score for that.
- Hub packages do not change: the owner starts every hub operation, approves its
  plan and approves the merge.
- Only the coordinator merges. Workers still never merge, and commit or push
  only when their brief quotes approval. Do not edit the role files.
- After merging, the coordinator checks that the deploy run passed and tells the
  owner what was merged.
- The monthly pipeline is not covered. It still has to pass its trust gate and
  needs its own decision record.
- The owner also allowed this for vocabulary: an AI may suggest words to look
  for, if three publishers then back the word up. Label those words.

Note, 2026-12-31: the coordinator added these clarifications after review
round 1. They are not the owner's words.
- Ask once: a plan or request the owner approved that names a specific risky
  change covers that change. Taste is judged on the finished result.
- "These rules" means `AGENTS.md`, `docs/workflow/`, `docs/decisions/`, the role
  files and the GitHub check (`.github/workflows/deploy.yml` and
  `scripts/check-site.mjs`). Changing any of them is a risky change.
- Minor findings are sent back for rework too. A review with any open finding
  counts as failed for the two-round limit.
- An approved plan, with its brief, can be committed and opened as a pull request
  without asking. Merging it without asking needs an independent review with no
  open findings, but no score.
- Scored work can be merged without asking only at a 5. A 4 is now called "Nearly
  ready".
- Commits, pushes and pull requests for hub changes also wait for the owner.
- This brief may be changed only to add this note.

Later on 2026-12-31 the owner answered "yes to all three": asking once, merging
approved plans without asking, and making the `check` job required on `main`.
The coordinator turned that setting on and updated 0003 and `AGENTS.md` to match.

## Files you may change
- `AGENTS.md`
- `docs/workflow/README.md`
- `docs/workflow/trust-score.md`
- `docs/decisions/0003-merge-without-asking.md` (new, status accepted)
- `docs/decisions/0001-project-workflow.md`: only the status line, to say that
  0003 replaces its merge rule
- `docs/decisions/README.md`: the index
- `plans/development/web-design-vocabulary-site-context-map.md`: only the
  `rule-change` row, which repeats the old rule, and the `entry-rule` row, to add
  the vocabulary decision

## Out of scope
Everything else, including GitHub settings, role files, the pull request
template and the site. No commit or push.

## Steps
1. Write 0003 from `docs/decisions/template.md`. Options: keep asking every time,
   merge when proven, merge at a score of 4 or more. Be honest that the owner may
   first see a mistake when it is live, and how it is undone: a pull request that
   reverts it.
2. Put the full rule in one place, `docs/workflow/README.md`. In `AGENTS.md` give
   the short version and link to it.
3. Fix every other sentence that states the old rule.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | The workflow guide states all three merge conditions and all four kinds of thing to ask about | Compare with "Decisions already made" |
| A2 | `AGENTS.md` states the short rule, links to the full one, and does not contradict it | Read both |
| A3 | No current rule still says to wait to be asked for a commit, push or pull request, or that the owner approves every merge | Search the files listed in Context for "owner approves", "owner asks" and "merge"; 0001's own text is history and may stay |
| A4 | The rule grants nothing beyond the quoted text and the points under it | Read the diff looking for wider permission |
| A5 | 0003 is accepted, in the index, and 0001 points to it | Read the three files |
| A6 | Pipeline, hub and worker limits still hold | Read the changed files |
| A7 | Every link added or changed points to a file or heading that exists | Open each |
| A8 | Only listed files changed, and the site check passes | `git status --short -uall`; `node scripts/check-site.mjs` exits 0 |

## Lessons and mistakes that apply
None apply. L-001 is about the hub. Checked on 2026-12-31.

## Deviation rule
- Small gap (a renamed file, a moved line, an obvious typo in this brief): fix
  it and report it.
- Big gap (it would change behavior or design, needs a file not listed, needs a
  new dependency, or a criterion cannot be met as written): stop and report.

## Report back
- Files changed.
- The result for each criterion, with evidence.
- Deviations.
- Anything unverified. Mark a claim without evidence "Unverified".
