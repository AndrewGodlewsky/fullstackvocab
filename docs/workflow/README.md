# Project workflow

How work gets from a request to a merge in this repository, for the owner and
for AI agents. If this file and [AGENTS.md](../../AGENTS.md) conflict,
AGENTS.md wins.

Words used here: a *diff* is the list of changed lines, a *commit* is a saved
version, a *branch* is a separate copy to work on, and to *merge* is to add a
branch to `main`, the official version. A *slug* is a short hyphenated name.

## Pick a size first

| Size | What it covers | What it needs |
|---|---|---|
| Tiny | A typo, wording, or a one-line fix with no behavior change | The coordinator makes the change and checks the diff. No plan, brief or score. |
| Normal | One unit of work | An approved plan (it can stay in chat), one brief, one review, one score |
| Large | Several units, or anything hard to undo: data, sign-in, payments, publishing, new dependencies, hosting | An approved written plan, one brief per unit, and a [decision record](../decisions/README.md) for each big choice |

When unsure, use the larger size. Changing what a rule or a definition means is
never tiny. The owner approves every merge, tiny ones included.

Installing, updating or removing hub packages is different: the owner's approval
of the printed hub plan replaces the plan, brief, review and score. The
owner then runs `/huhhb:huhhb-status`, and the coordinator checks its output and
the diff.

## Who does what

| Role | Job |
|---|---|
| Owner | Sets goals. Approves plans, changes to acceptance criteria, and merges. |
| Coordinator | The main session the owner talks to. Scopes, plans, writes briefs, starts workers, scores and reports. |
| builder | Writes code and tests for one brief. |
| docs-writer | Writes documentation for one brief. |
| reviewer | Checks one diff, read-only. Did not do the work and does not give the score. |

The last three are defined in `.claude/agents/` for Claude Code and
`.codex/agents/` for Codex.

Workers have not seen the chat, so the brief must stand alone.

- **If your tool can start a role by name** (Claude Code can), use the name.
- **If it can start subagents but not by role name** (Codex CLI 0.180.0 could
  not), start a plain subagent. Tell it to read and follow
  `.codex/agents/<role>.toml`, then give it the brief.
- **If it cannot start subagents**, open a fresh session for the build and
  another for the review. Give each one the role file and the brief, so that
  nobody reviews or scores their own work.

## Steps

1. **Scope.** The coordinator and owner agree the goal, who it is for, what is
   out, and how they will know it is done. First, the coordinator reads
   [LESSONS](../LESSONS.md), the index in [MISTAKES](../MISTAKES.md) and any
   relevant [decision records](../decisions/README.md).
2. **Plan.** The coordinator drafts the plan and the owner approves it before
   anything is built. Approval is an explicit yes to this plan; silence or
   "looks interesting" does not count. Save a written plan as
   `plans/development/YYYY-MM-DD-<slug>.md` with `Status: draft` at the top.
   Once the owner approves it, change that line to
   `Status: approved by the owner on YYYY-MM-DD`. Never build from a draft.
   Writing a plan is this step, not a unit of work, so it needs no brief,
   review or score.
3. **Brief.** The coordinator fills in the
   [brief template](brief-template.md), one per unit, and saves it as
   `plans/development/YYYY-MM-DD-<slug>-brief-<n>.md`. The acceptance criteria,
   the checks that decide whether the work is done, are written and shown to the
   owner before building starts. After that they change only if the owner
   agrees, and the brief notes the change.
4. **Build.** One builder or docs-writer works on each brief, on a feature
   branch. Units that touch the same files run one after another. If a worker
   stops on a [big gap](brief-template.md#form), the coordinator updates the
   brief before work continues. If the update departs from the approved plan,
   adds a dependency or changes a criterion, the owner agrees first.
5. **Review.** A reviewer checks the diff against the brief. Give it:
   - the brief and the version to review;
   - the diff, including new files: `git diff` leaves out untracked files, and
     `git status --short -uall` lists them;
   - the files and deviations the worker reported, without its arguments for why
     the work is good;
   - the names of any plans, briefs, logs, decision records and earlier units
     that are also in the diff, so that it expects them.
6. **Score.** If a criterion needs the owner's judgment, ask for it first. The
   coordinator scores the work with [trust-score.md](trust-score.md) and tells
   the owner the score, the reasons and what was not verified. For large work,
   score each unit. If one pull request holds several units, also review and
   score them together against all their briefs, and record that score.
7. **Rework or merge.** Work scored 1, 2 or 3 needs [rework](#rework). A score of
   4 or 5 is ready for the owner. When the owner asks for a commit and pull
   request, fill in the
   [pull request template](../../.github/pull_request_template.md). The owner
   approves the merge; a score never merges anything.
8. **Learn.** Add a lesson or mistake only if it is worth reusing. Record big
   choices as decisions. Adding to a branch that is already scored voids the
   score, so do it before the final review or on the next branch.

## Rework

- Send the same brief with only the failed items (checks, criteria, deviations
  and important findings) and the evidence for each. The worker fixes only those.
- If nothing failed and only proof is missing (a check not run, a review not
  finished, the owner's judgment not given), do not change the work. Get the
  proof for the same version and score it again.
- Review and score the changed version again. A fix can cause new problems.
- If two rework rounds in a row leave the score no higher than it was before
  them, stop. Name the assumption the attempts share and bring the owner
  options.
- If criteria were not written before building, or a needed check cannot run,
  more building will not fix that. Stop and ask the owner how to proceed.

## Example: one normal piece of work

An invented example. Nothing in it exists in this repository.

1. The owner asks for a standard format for glossary entries.
2. The coordinator reads the logs, then replies in chat with a short plan: the
   goal, what is out, and how they will know it is done. The owner replies
   "Plan approved."
3. The coordinator saves a brief like the
   [filled-in example](brief-template.md#example) and shows the owner its
   criteria.
4. A docs-writer writes the page and reports evidence for each criterion.
5. A reviewer finds that one field has no definition. This is an unmet
   criterion.
6. The coordinator scores the work 2 and sends the brief back with that one
   item.
7. The docs-writer adds the definition. A reviewer checks the new version and
   finds nothing to fix. The coordinator scores it 5.
8. The owner asks for a commit and a pull request, reads it, and approves the
   merge. Nothing was worth logging, so nothing is added.
