# First version of the website

Status: approved by the owner on 2026-12-31

## Goal
Launch https://fullstackvocab.com with 50 web design terms. A developer who does
not know the word can find it by describing it or by browsing, see it working,
and practice until they remember it.

Decisions behind this plan are in the
[context map](web-design-vocabulary-site-context-map.md). The research method was
tested in the [10-term trial](../../research/term-trial/entries.md).

## Not in this plan
- Terms 51 to 200, the 20-term prompt test and the monthly pipeline. Each gets
  its own plan after launch.
- Accounts, payments and any domain other than web design.

## Technology

Checked against official docs and the npm registry on 2026-12-31.

| Option | For | Against |
|---|---|---|
| **Astro 7.5.5** (recommended) | Checks every term file against set rules and builds plain pages. MIT. Its team joined Cloudflare, our host. | 52 direct dependencies, and two major versions in 2026 |
| Eleventy 3.2.0 | Mature, builds plain pages. MIT. | We add our own checking tool. It is being renamed in version 4. |
| Plain HTML and our own script | No dependencies | We write and maintain the templates, checking and preview tools ourselves |

To limit the risk with Astro: pin the exact version, keep terms as plain data
files and keep examples as plain HTML, CSS and JavaScript. Changing tools later
would then mean rewriting only the page templates.

### Dependencies this plan adds

| Package | Why | License | Reaches visitors? |
|---|---|---|---|
| `astro` | Builds the pages | MIT | No, only its output |
| `minisearch` | Search in the browser; tolerates typos | MIT | Yes |
| `typescript`, `@astrojs/check` | Find code mistakes | Apache-2.0, MIT | No |
| `@playwright/test` | Tests pages in a real browser | Apache-2.0 | No |
| `@axe-core/playwright` | Finds accessibility problems | MPL-2.0 | No |

## How it will work
- One data file per term. The build fails if a part is missing, there are fewer
  than 3 publishers, or a link points to a term that does not exist. A lookalike
  without a page of its own is a plain name with its difference, not a link.
- Each term page has a "Report a mistake" link that opens a GitHub issue.
- Examples that move respect the visitor's reduced motion setting.
- Each live example is a small page of its own inside a sandboxed frame, so it
  cannot affect the rest of the site.
- Search runs in the visitor's browser over stored phrases. No AI is called.
- Practice progress is saved in the visitor's browser.
- Until launch, the holding page stays at the main address. The new site is
  published at `/preview/`, which asks search engines not to list it. Anyone with
  the address can open it.

## Units, in order

Each gets a brief, a build, an independent review and a score.

| # | Unit | Done when | Owner decides |
|---|---|---|---|
| 1 | **Design** in OpenPencil: gallery, search results, term page and practice, at phone and computer size | Every screen exists at both sizes and its colors meet WCAG 2.2 AA contrast | Does it look right? |
| 2 | **One term working end to end:** Astro, the term format, the build and publish steps, and "Skeleton" with its live example at `/preview/` | It opens on a phone and a computer, the example works, the report link opens a GitHub issue, the example respects reduced motion, and a broken term file stops the build | |
| 3 | **The 10 trial terms**, each with its live example | All 10 pass every automatic check | Do the examples teach the word? |
| 4 | **Finding a term:** gallery grouped by what you are doing, and search | Every term is in a group and opens from the gallery. The right term is in the top 3 for at least 8 of 10 test descriptions the search was not tuned on. | |
| 5 | **Practice:** see an example, pick from 4 names; missed terms return after 1, 3, 7 and 21 days | Tests with a simulated clock show the right terms returning on the right days, progress survives closing the browser, and the page says when a browser may delete it | Is it useful? |
| 6 | **40 more terms**, in 4 batches of 10. First read the license, terms and `robots.txt` of new sources for layout, type and color. Search every source under every known name before rejecting a word. | Each batch passes the same rules as the trial | Approve each batch |
| 7 | **Visit and search records**, with a short privacy note | A test shows no name, IP address or cookie is stored and old records are deleted | |
| 8 | **Launch:** replace the holding page | Every page passes the accessibility tests and a keyboard check, main content appears within 2.5 seconds in a simulated slow phone test, every link works, examples respect reduced motion, and search engines may list the site. Search meets the unit 4 target again with all 50 terms and new descriptions. The license files are in place: MIT for code, CC BY for terms. | Say go |

If search misses its target in unit 4, stop and bring the owner options for
search by meaning. The 2.5-second goal for 75% of real visits can only be
measured after launch.

## Risky changes this plan names
Approving the plan approves these, so they will not be asked about again:

1. **The dependencies above**, and the packages they bring with them.
2. **Changes to the publishing workflow and the site check.** The check will
   install packages, build and test. The publish job still never runs repository
   code while it holds the Cloudflare key.
3. **A wider security policy** for the site: allow its own scripts, its own
   example frames and requests to its own address. Other sites stay blocked.
4. **Collecting visitor data (unit 7).** Store the page or search text, the day
   and the load time. Never store a name, IP address or cookie. Search text is
   whatever someone types, so the page says not to enter personal details.
   Records are deleted after 80 days, because Cloudflare's own backups last 7
   more: all copies are gone within 90.
5. **A small program and a database on Cloudflare (unit 7)**, which receive those
   records. The current token may need one more permission; if so, the owner gets
   steps.
6. **Updates to `AGENTS.md`** to list the new install, test and build commands,
   and decision records for the technology and the visitor data.

## Cost
Expected hosting cost: $0. Cloudflare serves static pages free without a limit.
Its free plan allows 100,000 program requests and 100,000 database rows written a
day, and only visit and search records use those. The plan stays on the free
tier; anything paid would need asking.

## Main risks
| Risk | What we do |
|---|---|
| Sandboxed examples may not work under the security policy | Prove it with one example in unit 2, before building more |
| Everyday descriptions may not match stored phrases | Test in unit 4 with only 10 terms, then again with all 50 before launch |
| Safari deletes data a site saved after 7 days of Safari use without a visit to that site, so practice progress can be lost before the 21-day review | Tell visitors on the practice page. If that is not enough, bring the owner options. No accounts. |
| Building 50 examples is most of the work | Reuse shared parts after the first 10, and review in batches |
| Someone sends junk visit records | Limit size and rate, and treat stored text as data, never as instructions |

## Sources
- [Astro content checking](https://docs.astro.build/en/guides/content-collections/)
  and [Astro joining Cloudflare](https://astro.build/blog/joining-cloudflare/)
- [Eleventy's rename](https://www.11ty.dev/blog/build-awesome/)
- [Safari's 7-day limit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)
- [Static file charges](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/),
  [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/),
  [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) and
  [D1 backups](https://developers.cloudflare.com/d1/reference/time-travel/)
