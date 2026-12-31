# 0002: Design the website in OpenPencil

- **Status:** accepted
- **Date:** 2026-12-30

## Context

The website needs a place where the owner and AI agents can design it together
before it is built. The owner uses several AI tools, including Claude Code,
Codex and Gemini, so the design tool cannot depend on one of them.

## Options considered

- **OpenPencil:** open source. The design is one file in this repository, and
  any AI tool that supports MCP can edit it. The desktop app must be running.
- **A hosted design tool such as Figma:** widely used, but the design would live
  in an outside account instead of this repository.
- **Design directly in code:** no extra tool, but no stack has been chosen, and
  trying out ideas is slower.

## Decision

Use OpenPencil. The owner wants open-source software that works with any of the
AI tools in use. The design file is `design/fullstackvocab.fig`, and
[AGENTS.md](../../AGENTS.md) explains the connection.

## Consequences

- **Good:** Every AI tool works on the same design, and the design is versioned
  with the project.
- **Good:** No global settings are needed for the connection.
- **Bad:** Git cannot show or merge changes inside the design file, so only one
  person or agent should edit it at a time.
- **Bad:** The repository is public, so pushed designs are public too.
- **Bad:** Each AI tool needs its own small settings file, and the folder must
  be allowed in OpenPencil on every computer.

## Revisit when

- OpenPencil cannot do something the design needs.
- Several people need to edit the design at the same time.
