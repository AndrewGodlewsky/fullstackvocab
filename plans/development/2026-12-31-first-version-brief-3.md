# Brief: the other nine trial terms

Unit 3 of [the plan](2026-12-31-first-version.md).

## Goal
The owner can open all 10 trial terms at https://fullstackvocab.com/preview/, use
each live example, and judge whether the examples teach the words.

## Context
- Unit 2 built the site, the term format and Skeleton. Follow its pattern:
  `content/terms/skeleton.json`, `public/examples/skeleton/`, `src/terms.mjs`.
- The approved words are entries 2 to 10 in `research/term-trial/entries.md`.
  Quotes, links and dates are in `research/term-trial/evidence.md`.
- The approved design is `design/fullstackvocab.fig`. The worker cannot open it,
  so the coordinator gives the path of pictures of it. The home page shows all
  four groups and a small picture for each term. The Toast page and its example
  are drawn in full.

## Decisions already made
- The owner approved the plan on 2026-12-31. Unit 3 is "The 10 trial terms, each
  with its live example".
- Each example does what the entry's "Live example" line says, so a visitor learns
  the word by using it. Where the entry compares two things, such as before and
  after, the visitor can switch or see both.
- Groups, in this order, with the design's names:
  - Tell people what is happening: Skeleton, Empty state, Toast
  - Let people choose: Combobox, Segmented control
  - Show more without the clutter: Popover, Progressive disclosure
  - Guide people through a page: Step indicator, Visual hierarchy, Focus
    indicator
- Examples share one stylesheet for what they have in common. Each keeps its own
  folder, and its script stays classic and small.
- Examples are models for people who will copy the idea, so each follows the W3C
  pattern for its kind where one exists (combobox, dialog, tooltip, disclosure).
  "Bad" examples, such as the form with no focus outline, are clearly labelled
  and are the only exception.
- Evidence rows marked "Meaning" become the sources. The page shows every source
  the entry lists.
- Lookalikes that are now terms become links, including Skeleton's "Empty state".
- Popover's other names read: None found. Carbon's toggletip is a close relative.
  Write toggletip without quotation marks, because it is not another name.
- Visual hierarchy and Focus indicator were suggested by an AI and then backed by
  sources. Their pages say so in one quiet line near the sources: "An AI
  suggested this word. The sources above back it up."
- No new packages, no fonts, no search, no practice.
- Changed during the work: Popover's "Live example" line now says the card opens
  "just below it", not "beside it", because that is where it opens. The owner
  agreed on 2026-12-31.

## Files you may change
- `content/terms/**`, `public/examples/**`, `public/theme.css`
- `src/**`, `tests/**`, `playwright.config.ts`
- `scripts/check-site.mjs`, only if a safe example is wrongly refused
- `research/term-trial/entries.md`, only for the Popover change above (added
  during the work)
- This brief, for notes on changes the owner agreed to

## Out of scope
`site/`, the workflow, packages, documentation. No commit, push or publishing.

## Steps
1. Move the parts Skeleton's example shares into one stylesheet.
2. Add the nine terms and examples.
3. Extend the tests so that every term and example is covered without repeating
   the same test by hand.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | All 10 terms are on `/preview/` in the groups and order above, each with its small picture | A test, and a comparison with the design picture |
| A2 | Every page has every part of its entry, worded as in `entries.md` | Compare all 10 |
| A3 | Every source link, date and quote matches `evidence.md` | Compare by script |
| A4 | Each example does what its "Live example" line says, by mouse, touch and keyboard, at 1440 and 390 | At least one test per example for what teaches the word |
| A5 | No example is cut off or scrolls inside its frame in any state, and no page scrolls sideways, from 320 to 1440 | A test that puts each example in its tallest state |
| A6 | The automatic accessibility test finds no WCAG 2.2 A or AA problem on any page or in any example, in its main states. The labelled bad examples are the only exceptions, and each is listed. | Tests |
| A7 | With reduced motion nothing moves, and under forced colors every example still makes its point | Tests, and screenshots for forced colors |
| A8 | No policy violation or browser error anywhere | Tests |
| A9 | Skeleton still works as before | Its tests pass |
| A10 | `npm run check` passes in the repository and in a clean copy | Run both |
| A11 | The owner finds that the examples teach the words | The owner answers. Answered yes on 2026-12-31, after being given steps to try all 10. |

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
