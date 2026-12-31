# fullstackvocab: project guidance

## Scope

Facts and rules for this repository, for every agent working in it. This is
the only file to edit: `CLAUDE.md` just imports it. Personal preferences
belong in user-level instructions. Temporary notes for one checkout belong in
an untracked `WORKTREE.md`.

## Project boundaries

- fullstackvocab is a website that teaches people the vocabulary of a domain,
  so they can tell an AI accurately what they want built in that domain.
- Status: planning. There is no application code and no stack has been chosen.
  Do not scaffold an app, pick a framework or add dependencies until the owner
  has approved a plan.
- Project skills come from the huhhb hub. `.huhhb/manifest.lock` records their
  versions and file hashes. Do not hand-edit files the hub installed.
- The owner starts every hub operation by typing its command (for example
  `/huhhb:huhhb-add NAME`) and approves the plan it prints.
- Skills are installed for Claude Code only. The hub treats `AGENTS.md` as a
  sign of Codex, so pass `--agents claude` to every hub add, update or remove.
  Otherwise it also installs a copy of every skill for Codex.

## Checks

- None yet. No install, run, test, lint or build command exists in this
  repository. When the stack is chosen, list each command here with the file
  that defines it.

## Working rules

- This GitHub repository is public. Never commit secrets, `.env` files,
  personal data or content from private or internal repositories.
- Work on a feature branch, never directly on `main`. Commit, push and open
  PRs only when the owner asks.
- Save approved plans in `plans/development/` as `YYYY-MM-DD-<slug>.md`.
- Report a missing or unverified command instead of guessing.

## Exceptions

- None.
