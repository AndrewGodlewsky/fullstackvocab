# Brief: finding a term by describing it

Unit 4 of [the plan](2026-12-31-first-version.md).

## Goal
A developer who cannot name what they picture types it in their own words at
https://fullstackvocab.com/preview/ and sees the right term among the first three
results.

## Context
- The home page already shows the gallery in groups. This unit adds search.
- Terms are in `content/terms/*.json`; rules and groups are in `src/terms.mjs`.
- The approved design is `design/fullstackvocab.fig`. The worker cannot open it,
  so the coordinator gives the path of pictures of the home page and the search
  page at both sizes.
- The live security policy is in `.github/workflows/deploy.yml`. It has
  `form-action 'none'`, so the browser blocks every form from being sent. It
  allows the site's own scripts and requests to its own address.
- `minisearch` 7.3.0 is MIT, has no dependencies and no install script (npm
  registry, read on 2026-12-31).

## Decisions already made
- The owner approved the plan, which names `minisearch`, and said "publish now and
  start on search" on 2026-12-31. Install exactly `minisearch` 7.3.0 and nothing
  else.
- The home page gets the design's sentence, search box, "Find the word" button and
  the two "Try" links. Results are on their own page, `/preview/search/`.
- What someone types never leaves the browser. Keep it in the part of the address
  after `#`, which browsers do not send, so that reload, Back and a copied link
  still work. Show it only as text, never as HTML.
- The form is handled by script and not sent. Without JavaScript the search box
  does not show and the gallery still works.
- Search covers each term's name, other names, phrases, tags and meaning. It
  forgives typos and word endings. No AI is called.
- Results: one "Best match" with its picture, name, meaning, the stored phrase that
  matched best with the matching words highlighted under "Why this matched your
  words", and "Try it and learn it". Then up to two under "Did you mean". The
  picture is the term's `card.svg`, drawn large, because it shows the idea without
  being used. If the match was not in a phrase, leave out the "Why" part.
- With nothing typed, ask for a description. With no match, say: "No word matches
  that yet. Try describing what it looks like or what it does." Both link to the
  gallery. Weak matches must not fill the page: nonsense finds nothing.
- Leave "Practice" out of the menu until that page exists.
- **The quality test is hidden.** The coordinator holds test descriptions that
  nobody who builds or reviews this has seen. Do not look for them or ask for
  them. Tune with general means only (fields, weights, typos, word endings, common
  words to ignore, and everyday synonyms that are not about one term), using
  descriptions you write yourself. Do not change any term's phrases.
- Fix from the last review, which the owner asked to have done with this unit: in
  Step indicator these texts get shorter, so that the buttons do not move.
  "What you are buying" becomes "Your cart"; "Where should we send it?" becomes
  "Where to?"; "By the card that ends in 4242." becomes "Card ending in 4242.";
  "$48, to 14 Mill Lane, by card." becomes "$48, to 14 Mill Lane."; "Your parcel
  arrives on Thursday." becomes "It comes on Thursday."

## Files you may change
- `package.json`, `package-lock.json`, only to add `minisearch`
- `src/**`, `tests/**`
- `public/examples/step-indicator/**`, only for the fix above
- `public/licenses.txt` (new)

## Out of scope
Practice, fonts, visit records, new terms, the workflow, documentation, `site/`.
No commit, push or publishing.

## Steps
1. Install the package. Put the matching in one module with no page code in it, so
   that a script can import it and ask for the results of a description.
2. Build the search box and the results page.
3. Write tests, including your own descriptions, which say that they were used for
   tuning.
4. Make the Step indicator fix.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | The right term is in the top 3 for at least 8 of 10 descriptions the search was not tuned on | The coordinator runs the hidden descriptions through the module once the build is finished |
| A2 | Every stored phrase finds its own term first | A test over all phrases |
| A3 | Every term is in a group and opens from the gallery | A test |
| A4 | Both pages match the design at 1440 and 390, except for the decisions above | Compare with the design pictures |
| A5 | Search works by mouse, touch and keyboard: typing and Enter, the button, and the "Try" links. Reload, Back and a copied link show the same results | Tests |
| A6 | A screen reader is told when the results change, and the page title names the search | A test of the markup and title |
| A7 | What is typed is in no network request and is never read as HTML | Tests that watch every request and type markup |
| A8 | Nothing typed, no match and nonsense each show their message, and text of 1,000 letters breaks nothing | Tests |
| A9 | The highlighted words are words the visitor typed, or a close form of them | A test |
| A10 | No WCAG 2.2 A or AA problem found automatically, no browser error, no policy violation, and no sideways scrolling from 320 to 1440, in every state | Tests |
| A11 | Without JavaScript the gallery works and no dead search box shows | A test |
| A12 | MiniSearch's license text is published with the site | Open `/preview/licenses.txt` |
| A13 | Step indicator's buttons stay in place through every step from 320 to 390 | A test that fails on the old texts |
| A14 | `npm run check` passes in the repository and in a clean copy | Run both |

If A1 is missed, the coordinator stops and brings the owner options, as the plan
says. It is not tuned against the hidden descriptions.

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
