# Lessons

What worked and is worth reusing. Things that went wrong go in
[MISTAKES.md](MISTAKES.md); big choices go in [decisions](decisions/README.md).
The [workflow](workflow/README.md) says when to read and add to this log.

## Adding an entry

- Add one only if it would change how someone does later work.
- Put the newest entry last and use the next free number.
- Do not rewrite an entry. If it turns out wrong, add a new one and put
  `Superseded by` with a link to it under the old heading.
- This repository is public: no private data.

```markdown
### L-NNN - YYYY-MM-DD - topic

- **Learned:** the lesson, in one or two sentences.
- **Evidence:** a pull request, commit, file or repeatable check.
- **Use when:** the situation in which a reader should apply it.
```

## Entries

### L-001 - 2026-12-30 - huhhb hub

- **Learned:** The hub detects agents by the files in the repository. Adding
  `AGENTS.md` made it target Codex as well as Claude Code.
- **Evidence:** Pull requests #2 (merge commit `6466dd0`) and #3 (merge commit
  `95f8dfb`) in this repository.
- **Use when:** Running a hub change, or adding or removing `AGENTS.md`,
  `CLAUDE.md`, `.agents/`, `.codex/` or `.claude/`. Read the `Target agents`
  line in the preview before approving it. [AGENTS.md](../AGENTS.md) gives the
  expected value.
