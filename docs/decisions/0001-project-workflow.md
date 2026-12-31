# 0001: Keep the project workflow in this repository

- **Status:** accepted; merge rule superseded by [0003](0003-merge-without-asking.md)
- **Date:** 2026-12-30

## Context

The owner builds this project with two AI agents, Claude Code and Codex. Agents
start without knowing what was said in earlier chats. The project needs one
agreed way to plan, build, review and merge, and a place to keep what was
learned. It is still in planning and has no tests.

## Options considered

- **No process:** nothing to maintain, but plans, checks and lessons stay in
  chats.
- **User-level setup shared by all projects:** written once, but it changes the
  owner's global settings, and a clone of this repository would not include it.
- **Repository-level setup:** both agents and every clone get it, but it must be
  copied to other projects and its files maintained.

## Decision

Use the repository-level setup. The owner did not want global changes.

- The steps are in the [workflow](../workflow/README.md).
- The owner approves every merge. The [trust score](../workflow/trust-score.md)
  is advice and never merges anything.
- `main` is protected on GitHub: changes need a pull request, force-pushes and
  deletion are blocked, and nobody is on a bypass list. Required tests will be
  added once tests exist.

## Consequences

- **Good:** Claude Code and Codex follow the same rules, and changes to those
  rules go through review like any other change.
- **Good:** Plans, decisions, lessons and mistakes stay with the project.
- **Bad:** Other projects need their own copy, and copies can drift apart.
- **Bad:** There are more files to maintain, including two versions of each
  agent role.
- **Bad:** Every merge waits for the owner.

## Revisit when

- The first tests exist: make them required on `main`.
- Another project needs the same workflow.
- The steps regularly cost more time than the problems they catch.
