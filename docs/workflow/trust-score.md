# Trust score

A number from 1 to 5 that sums up the evidence for one version of the work. It
is not a probability that the work is right, and it is not enough to merge.
Scored work can be
[merged without asking](README.md#finish-and-merge-without-asking) only at a 5,
and the GitHub check must pass too. The [workflow](README.md) says who scores,
when, and what happens next.

## Before you score

- Have the brief, the worker's report and the reviewer's report in front of you.
- Name the exact version: a commit, or "uncommitted working tree on `<branch>`,
  round `<n>`". The first build is round 1; each later change to the work starts
  a new round.
- Check that the review and the evidence are for that same version.

## Findings

- **Important:** a wrong result (including a brief's Goal that is not met), lost
  or exposed data, a broken rule, or an unmet criterion.
- **Minor:** worth fixing, harmless if left.

## Procedure

Answer the questions in order. Stop at the first one that gives a score.

1. **Can the work be judged?** Score **1** if either is true:
   - The acceptance criteria were not written before building started.
   - A needed check could not run.
2. **Is anything known to fall short?** Score **2** if any is true:
   - A check failed.
   - A criterion is not met.
   - A big deviation is unresolved. The [brief](brief-template.md) defines "big".
3. **Is anything still unproven?** Score **3** if any is true:
   - A criterion lacks repeatable evidence for this version.
   - No independent review has finished for this version.
   - An important finding is open.
4. **Did that review find anything to fix, even something minor?**
   - Yes: score **4** and list the remaining minor findings.
   - No: score **5**.

| Score | Name | In short |
|---|---|---|
| 1 | Cannot judge | There is no fair way to tell |
| 2 | Falls short | A check failed, a criterion is not met, or a big deviation is unresolved |
| 3 | Unproven | No check or criterion is known to fail, but proof is missing or an important finding is open |
| 4 | Nearly ready | Everything is proven; only minor findings remain. Fix them or ask before merging |
| 5 | Clean | Everything is proven and the review found nothing to fix |

## Reading the questions the same way

- A criterion changed after building started counts as written in time only if
  the owner agreed and the brief notes it.
- A **needed check** is one the brief names, or one listed under "Checks" in
  [AGENTS.md](../../AGENTS.md) that covers the changed files. A check that does
  not exist and is not named in the brief is not a needed check.
- **Could not run** means it was tried, or is known to be impossible here. If
  it could run but nobody ran it, the evidence is missing: that is a 3.
- **Repeatable evidence** is a command with its result, or an observation that
  someone else can make again. "I checked it" is not evidence.
- If the reviewer lists a criterion as not checked, the worker's report alone
  does not prove it. The coordinator makes the check on this version and records
  the result; until then it is a 3.
- For subjective work such as tone or visual design, the owner's stated
  judgment is valid evidence.
- An **independent review** is by a reviewer that did not do the work.
- An important finding stays **open** until a reviewer confirms the fix or
  withdraws the finding. The coordinator cannot close it.
- A big deviation is **unresolved** until it is undone, or settled as the Build
  step of the [workflow](README.md#steps) says.

## When the score stops counting

Any change to the work after scoring voids the score. Review and score the new
version, however small the change.

Committing exactly the scored files, with no edits, is not a change. Record the
commit and add "committed unchanged".

## Recording it

For a pull request, use the
[template](../../.github/pull_request_template.md). Elsewhere, report:

```text
Trust score: <1-5> <name>
Version: <commit, or "uncommitted working tree on <branch>, round <n>">
Why: <the question that decided it, and the evidence>
Open findings: <list with severity, or "none">
Not verified: <list, or "nothing">
```
