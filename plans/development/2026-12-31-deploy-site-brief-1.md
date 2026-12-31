# Brief: publish a holding page from GitHub to fullstackvocab.com

## Goal
Every merge to `main` publishes the site to https://fullstackvocab.com, starting
with a simple holding page, so the real site has a working path to the public.

## Context
- The owner asked for this in chat on 2026-12-31. No stack is chosen, so this
  uses plain HTML and CSS only.
- Cloudflare recommends Workers for new static sites
  (https://developers.cloudflare.com/pages/). Requests to static assets are free
  (https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
- The pattern follows the owner's public repository
  AndrewGodlewsky/rising-repos-site, `.github/workflows/deploy.yml`: a job with
  no secret checks the site, and a separate job that never checks out the
  repository holds the Cloudflare key.

## Decisions already made
- The Cloudflare settings are written inside the deploy job, not in a
  `wrangler` file in the repository. A `wrangler` file can name a build command,
  which would run with the key.
- Pinned actions, already in use in the owner's other repository:
  `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` (v7.0.1),
  `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9` (v7.0.2),
  `actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333` (v8.0.2).
- Run wrangler with: `npm exec --yes --ignore-scripts --before=2026-10-29
  --package=wrangler@4.155.0 -- wrangler deploy --config <file>`.
- Worker name `fullstackvocab`. Custom domains `fullstackvocab.com` and
  `www.fullstackvocab.com`. `workers_dev` and `preview_urls` are false.
- GitHub environment `deploy`, limited to `main`, holds `CLOUDFLARE_API_TOKEN`
  and `CLOUDFLARE_ACCOUNT_ID`. The coordinator creates it.

## Files you may change
- site/index.html, site/404.html, site/style.css, site/favicon.svg,
  site/robots.txt (all new)
- scripts/check-site.mjs (new)
- .github/workflows/deploy.yml (new)
- AGENTS.md (only the Status bullet and the Checks section)

## Out of scope
The real site, its design, any framework, analytics, Discord, DNS, GitHub
settings, publishing.

## Steps
1. Write the holding page: the name "Full Stack Vocab", one sentence on what is
   coming ("Find the right word for what you want to build, and remember it."),
   and that it starts with web design. Clean, readable on a phone, light and
   dark, no JavaScript, no outside requests, no cookies. Link to the public
   GitHub repository. Set the canonical address to https://fullstackvocab.com/.
   Write a matching 404 page.
2. Write `scripts/check-site.mjs` with Node only, no packages. It fails, naming
   the file, when: index.html or 404.html is missing; a page lacks a lang,
   title, description, viewport or exactly one h1; a local link or file
   reference does not exist; a page loads anything from another site or contains
   a script; or `site/` holds a symlink, a `_worker.js`, `_headers`,
   `_redirects` or `_routes.json` file, or a file type other than html, css,
   svg, png, txt, xml or ico. It takes an optional folder argument so it can be
   tested on a bad copy.
3. Write the workflow. Job `check` runs on pull requests, pushes to `main` and
   by hand: it checks out without keeping credentials, runs the script and
   uploads `site/` as an artifact. Job `deploy` runs only on `main` after
   `check`: environment `deploy`, no permissions, no checkout. It downloads the
   artifact, repeats the refusal of control files and symlinks, writes
   `_headers` (a strict content security policy that allows only the site's own
   styles and images, plus nosniff, no framing, no referrer and a permissions
   policy), writes `version.txt` holding the commit, stops quietly if `main`
   has moved on, deploys, then checks that https://fullstackvocab.com/version.txt
   shows this commit, retrying for up to 2 minutes, and fails if it does not.
   Deploys take turns and are not cancelled.
4. Update AGENTS.md: the status is still planning and no stack is chosen, but a
   holding page exists in `site/`. List `node scripts/check-site.mjs` under
   Checks and say which workflow publishes the site.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | The check passes on the site | `node scripts/check-site.mjs` exits 0 |
| A2 | The check catches problems | On copies in a temporary folder, a missing title, a broken link, an outside script and a `_worker.js` each make it exit 1 and name the file |
| A3 | No job that runs repository code can reach a secret | Read the workflow: only `deploy` names secrets or the environment, and it has no checkout step |
| A4 | Every action is pinned to a full commit, and permissions start at none | Read the workflow |
| A5 | Only `main` can publish | Read the `if` on `deploy` |
| A6 | The pages work at 375 and 1280 pixels wide, in light and dark | Look at screenshots: nothing cut off or overlapping, text contrast at least 4.5 to 1 |
| A7 | The live site serves this version over HTTPS, and an unknown address shows the 404 page with status 404 | After publishing: request /version.txt and /nope |
| A8 | A merge to `main` publishes without anyone's help | After the merge: the workflow run passes and version.txt shows the merge commit |

A7 and A8 are checked by the coordinator after publishing.

## Lessons and mistakes that apply
None, checked on 2026-12-31. L-001 is about hub changes.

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
