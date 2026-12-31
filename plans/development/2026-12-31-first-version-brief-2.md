# Brief: one term working end to end

Unit 2 of [the plan](2026-12-31-first-version.md).

## Goal
The owner can open https://fullstackvocab.com/preview/ on a phone or a computer,
open "Skeleton", use its live example and read its entry. A broken term file can
never be published.

## Context
- The approved design is `design/fullstackvocab.fig`. The worker cannot open it,
  so the coordinator gives the path of pictures of it. The term page to follow is
  Toast. Its values:
  - Colors: page `#FAFAF7`, surface `#FFFFFF`, ink `#1B1D21`, muted `#555A63`,
    line `#DEDDD5`, control edge `#7A7D85`, skeleton grey `#D3D5DC`, example
    panel `#E9EDF6`, accent `#1D4ED8`, soft accent `#E3EAFD`, highlighter
    `#FFE27A`.
  - Type sizes: 14, 16, 20, 28, 36 and 56 px. Headings are bold with 115% line
    height, body text 150%. The term name is 56 px on a computer, 36 on a phone.
  - Page margins: 120 px at 1440 wide, 16 px at 390. Panel corners 16 px.
- The entry is number 1 in `research/term-trial/entries.md`. Its quotes and dates
  are in `research/term-trial/evidence.md`.
- Today `.github/workflows/deploy.yml` checks `site/` and publishes it as is, with
  a policy that blocks every script and frame. Its comments explain why the job
  with the Cloudflare key never runs repository code. That must stay true.
- `scripts/check-site.mjs` refuses every script today.
- Checked on 2026-12-31: `@astrojs/check` 0.9.12 accepts TypeScript 5 or 6, not 7.
  Astro 7.5.5 needs Node 22.23.4 or later, even-numbered versions only.
- A sandboxed frame without `allow-same-origin` has no origin of its own, so
  module scripts and fonts inside it need cross-origin permission. Classic
  scripts and stylesheets do not. Unverified here: prove it in the tests.

## Decisions already made
- The owner approved the plan on 2026-12-31 ("yes, approve the plan and start
  with the designs") and, after seeing the designs, said "I think you're good to
  get this merged. And to start all the final work". The plan names these
  packages, so installing them in this repository is approved. Use exact
  versions and commit the lock file: `astro` 7.5.5, `typescript` 6.0.3,
  `@astrojs/check` 0.9.12, `@playwright/test` 1.66.1, `@axe-core/playwright`
  4.14.1. Add nothing else. `minisearch` comes in unit 4.
- Install scripts stay off, with `ignore-scripts=true` in a project `.npmrc`.
- Tests use the Chrome that is already on the computer and on GitHub's runner
  (Playwright's `chrome` channel), so no browser is downloaded.
- Astro's telemetry is off for every command here, without changing any setting
  outside the repository.
- One JSON file per term. Fields: name, domain, group, tags, phrases, meaning,
  otherNames, lookalikes, goodToKnow (optional), samplePrompt, example, sources
  (publisher, link, date read, quote), and whether an AI suggested the word.
- A lookalike is either a link to a term, which must exist, or a plain name with
  its difference.
- The build fails if a part is missing, there are fewer than 3 different
  publishers, a quote has more than 25 words, a link is not `https`, a search
  phrase contains the term or one of its other names, or a linked term or
  example does not exist.
- The example is plain HTML, CSS and a classic script in its own folder, with no
  framework. It runs in a frame with `sandbox="allow-scripts"` and nothing more.
- The holding page stays at `/`, unchanged. The new site is at `/preview/`, with
  `noindex` in the page and in a response header.
- One policy covers the whole site: allow only this site's own scripts, styles,
  images, fonts, frames and requests. No inline script or style, no `eval`. Only
  this site may frame its pages.
- The tests serve the built site with the headers read from `deploy.yml`, so that
  what is tested is what is published.
- Light theme only. Fonts are named in one place and fall back to the system
  font. Do not add font files: the owner is being asked.
- Show no link to anything that does not work yet, such as Practice and search.
  `/preview/` is a simple page with a card for Skeleton.
- "Report a mistake" opens a new GitHub issue in this repository with the term's
  name filled in.

## Files you may change
- `package.json`, `package-lock.json`, `.npmrc`, `.nvmrc`, `tsconfig.json`,
  `astro.config.mjs`, `playwright.config.ts`, `.gitignore` (new, or added to)
- `src/**`, `content/terms/skeleton.json`, `public/**`, `tests/**` (new)
- `scripts/**`, including `check-site.mjs`
- `.github/workflows/deploy.yml`
- `AGENTS.md`: the status line, the Checks section and nothing else
- `docs/decisions/0004-build-with-astro.md` (new, status accepted) and the index
  in `docs/decisions/README.md`

## Out of scope
The files in `site/`. Search, practice, other terms, visitor records, fonts, a
dark theme. No commit, push or publishing.

## Steps
1. Prove the risky part first: a sandboxed example that works under the new
   policy. If it cannot work, stop and report.
2. Set up Astro and the term format, with tests for each rule that fails a build.
3. Build the Skeleton page and its example, then the `/preview/` page.
4. Make one command build everything into `dist/`: the holding page at the root
   and the new site in `preview/`.
5. Extend the site check for `dist/`. It must still refuse inline scripts, event
   handler attributes, anything loaded from another site, and control files.
6. Update the workflow: the check job installs with `npm ci`, checks, builds and
   tests, then uploads `dist/`. Pin any new action by commit, as the others are.
7. Update `AGENTS.md` and write decision 0004.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | From a clean copy, `npm ci` and one documented command run every check and pass | Run them in a copy of the repository without `node_modules` |
| A2 | The page follows the approved design at 1440 and 390 wide, with no sideways scrolling | Compare screenshots with the pictures; a test measures the width |
| A3 | Every part of entry 1 is on the page, worded as in `entries.md`, with the example above the name and the name above the meaning | Compare |
| A4 | The example works by mouse, touch and keyboard: "Load again" shows the shapes, then the list; "Spinner" shows the same wait without them | Tests, at both sizes |
| A5 | The example's frame has only `allow-scripts`, and the browser reports no policy violation and no error on any page | Tests, with the headers from `deploy.yml` |
| A6 | With reduced motion on, nothing in the example moves and it still works | Test |
| A7 | Each rule that should fail a build does, with a message naming the file and the problem | One test per rule, and one real build with a broken file |
| A8 | The automatic accessibility test finds no WCAG 2.2 A or AA problem on either page or in the example, and every control can be reached and seen with the keyboard | Tests |
| A9 | The report link opens a new issue form in this repository with the term's name | Read the link; do not create an issue |
| A10 | The holding page's files are published unchanged, and `/preview/` asks not to be listed in the page and in a header | Compare the files in `dist/` with `site/`; read the header rule |
| A11 | The job with the key still checks out nothing and runs no repository code. Only that job names a secret. Actions are pinned by commit. | Read `deploy.yml` |
| A12 | The site check still refuses each thing in step 5 | Try a broken copy for each |
| A13 | Only the named packages were added, at those versions | Read `package.json` |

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
