# 0004: Build the site with Astro and sandboxed examples

- **Status:** accepted
- **Date:** 2026-12-31

## Context

The first version needs 50 term pages that all follow the same rules, each with a
live example. A mistake in a term must not reach visitors, and an example must
not be able to affect the rest of the site. The site is static files on
Cloudflare, with a security policy that blocked every script and frame.

## Options considered

- **Astro 7:** checks every term file and builds plain pages. MIT, and its team
  joined Cloudflare, our host. It has 52 direct dependencies and had two major
  versions in 2026.
- **Eleventy 3:** mature and builds plain pages. We would add our own checking
  tool, and it is being renamed in version 4.
- **Plain HTML and our own script:** no dependencies, but we would write and
  maintain the templates, checking and preview tools ourselves.

## Decision

Use Astro. The owner approved it, with the packages it needs, in the
[plan for the first version](../../plans/development/2026-12-31-first-version.md)
on 2026-12-31.

- **Easy to leave:** versions are exact, terms are JSON files, and examples are
  plain HTML, CSS and JavaScript. Changing tools would mean rewriting only the
  page templates.
- **Terms:** the rules are in `src/terms.mjs`. A file that breaks one stops the
  build.
- **Examples:** each is a page in `public/examples/`, shown in a frame with
  `sandbox="allow-scripts"` and nothing more. The browser then treats it as a
  different site, so it cannot reach the page around it. A header does the same
  when an example is opened directly.
- **Security policy:** the site may load only its own scripts, styles, images,
  fonts, frames and requests. Inline code is blocked. The policy is in
  `.github/workflows/deploy.yml`, and the tests read it from there.
- **Publishing:** the job that installs packages and runs our code has no secret.
  The job with the Cloudflare key still runs none of our code.

## Consequences

- **Good:** A broken term, a blocked script or an accessibility problem that the
  tests can find stops publishing.
- **Good:** Visitors get plain pages. Astro itself is not sent to them.
- **Bad:** Checking a change now needs an install, Chrome and more time than the
  one script it replaces.
- **Bad:** A bad package in the check job cannot reach the Cloudflare key, but it
  could change the built files, and a script it added would be published. The lock
  file and turning install scripts off make this less likely, not impossible.
- **Bad:** The packages Astro brings can have security problems of their own, so
  updating them is now regular work.
- **Bad:** Inside an example's frame, module scripts and font files are blocked
  unless the server sends a cross-origin header. Examples use classic scripts and
  the system font. Tested in Chrome on 2026-12-31.

## Revisit when

- An Astro update takes more work than replacing it would.
- An example needs something the sandbox does not allow.
- The owner chooses fonts, because examples would need that header to show them.
