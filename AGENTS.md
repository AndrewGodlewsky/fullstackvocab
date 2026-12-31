# fullstackvocab: project guidance

## Scope

Facts and rules for this repository, for every agent working in it. This is
the only file to edit: `CLAUDE.md` just imports it. Personal preferences
belong in user-level instructions. Temporary notes for one checkout belong in
an untracked `WORKTREE.md`.

## Project boundaries

- fullstackvocab is a website that teaches people the vocabulary of a domain,
  so they can tell an AI accurately what they want built in that domain.
- Status: building the [first version](plans/development/2026-12-31-first-version.md)
  with Astro ([decision 0004](docs/decisions/0004-build-with-astro.md)). It is
  published at `/preview/`. Until launch, the holding page in `site/` stays at
  `/`. Add no dependency that an approved plan does not name.
- Project skills come from the huhhb hub. `.huhhb/manifest.lock` records their
  versions and file hashes. Do not hand-edit files the hub installed.
- The owner starts every hub operation by typing its command (for example
  `/huhhb:huhhb-add NAME`) and approves the plan it prints.
- This project supports Claude Code and Codex. Hub changes should target both,
  so check that the preview says `Target agents: codex,claude`. Claude Code
  skills go in `.claude/skills/` and Codex skills in `.agents/skills/`.
- Design the website in OpenPencil, in `design/fullstackvocab.fig`, whichever
  AI tool is in use. The OpenPencil desktop app must be running. Agents can only
  use the folders the owner added under Settings > MCP > MCP folders (only the
  home folder if none were added). Restart the app after adding one.
- Every tool runs the same local MCP server, `openpencil-mcp`, from the npm
  package `@open-pencil/mcp`. The npm package that is itself named
  `openpencil-mcp` is someone else's; do not install it.
- Each tool reads the server setting from its own file: `.mcp.json` (Claude
  Code, Grok), `.codex/config.toml` (Codex) and `.agents/mcp_config.json`
  (Antigravity, for Gemini). Keep them the same. For another tool, add its
  project-level file, not a global setting.

## Workflow

- Follow [docs/workflow/README.md](docs/workflow/README.md) for every change,
  from request to merge. It also defines the work sizes; tiny fixes skip most
  steps.
- Before planning, read [docs/LESSONS.md](docs/LESSONS.md) and the index in
  [docs/MISTAKES.md](docs/MISTAKES.md).
- Three worker roles: `builder` (code and tests), `docs-writer`
  (documentation; `docs_writer` in Codex) and `reviewer` (independent,
  read-only). They are defined in `.claude/agents/` and `.codex/agents/`;
  change both versions of a role together.
- Record big choices in [docs/decisions/](docs/decisions/README.md).
- The owner approves every plan.
- When work is finished, the coordinator (the main session) commits it, pushes it
  and opens a pull request without asking. It merges without asking only when
  every criterion is met, the GitHub check passes and an independent review has
  no open findings. A trust score alone is never enough.
- Before committing or merging, read
  [Finish and merge without asking](docs/workflow/README.md#finish-and-merge-without-asking).
  It lists what to ask the owner about first and what the rule does not cover,
  such as hub packages.
- Workers never merge. They commit or push only when their brief quotes the owner
  approving that exact action.

## Checks

- `npm ci` installs the exact packages in `package-lock.json`. Use the Node
  version in `.nvmrc`. `.npmrc` keeps install scripts off. The tests use the
  Chrome that is already installed.
- The other commands are defined in `package.json` and `scripts/`:
  - `npm run check` builds the site and runs every check and test. Run it before
    calling work finished.
  - `npm run build` builds `dist/`: `site/` at the root, unchanged, and the new
    site in `preview/`. A broken term file stops it. The rules are in
    `src/terms.mjs`.
  - `npm run dev` shows the new site while you edit it, without the live
    security policy.
  - `npm run preview` serves `dist/` with the headers from `deploy.yml`.
- Run Astro only through these commands or `node scripts/astro.mjs`, which turn
  its telemetry off.
- `.github/workflows/deploy.yml` runs `npm run check` on every pull request, and
  publishes `dist/` to https://fullstackvocab.com on every push to `main`.
- No lint command exists.

## Working rules

- This GitHub repository is public. Never commit secrets, `.env` files,
  personal data or content from private or internal repositories.
- Work on a feature branch, never directly on `main`.
- `main` is protected on GitHub, so changes reach it only through a pull
  request whose `check` job passed.
- Save approved plans in `plans/development/` as `YYYY-MM-DD-<slug>.md`. The
  workflow covers drafts, which carry `Status: draft`, and short plans that can
  stay in chat.
- Report a missing or unverified command instead of guessing.
- When the owner has to do something, give numbered steps, one action each, with
  the exact page, button or command. Then list the results to send back and what
  each should look like. Say which values are secret and must never be pasted
  into a chat, an issue or a file.

## Exceptions

- None.
