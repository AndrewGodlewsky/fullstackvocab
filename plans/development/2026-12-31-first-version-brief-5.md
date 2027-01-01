# Brief: practicing the words

Unit 5 of [the plan](2026-12-31-first-version.md).

## Goal
At https://fullstackvocab.com/preview/practice/ a visitor sees an example, picks its
name from four, and meets the words they missed again on later days until they
remember them.

## Context
- Terms are in `content/terms/*.json`; their rules are in `src/terms.mjs`.
- The approved design is `design/fullstackvocab.fig`. The worker cannot open it,
  so the coordinator gives the path of pictures of a question and of a wrong answer
  at both sizes.
- The plan: "see an example, pick from 4 names; missed terms return after 1, 3, 7
  and 21 days", and the page says when a browser may delete progress. Safari can
  delete what a site saved after 7 days of use without a visit to that site. The
  source is in the plan.
- The live security policy is in `.github/workflows/deploy.yml`.

## Decisions already made
- The owner approved the plan on 2026-12-31. Whether practice is useful is the
  owner's to judge on the finished page.
- "Practice" joins the menu on every page of the new site.
- **Picture:** the term's `card.svg`, drawn large, as in search. The live examples
  cannot be used, because some show their own name on a button.
- **Question:** each term file gets a `question`. Use exactly these:
  - Skeleton: What are these grey shapes, shown while a page loads, called?
  - Empty state: What is it called when a list with nothing in it shows a message
    like this?
  - Toast: What is the dark “Saved” box in the corner called?
  - Combobox: What is a text box that shortens its list as you type called?
  - Segmented control: What is the joined row of List, Grid and Map called?
  - Popover: What is the small card that opened beside the name called?
  - Progressive disclosure: What is it called when a form keeps extra fields out of
    sight until you ask for them?
  - Step indicator: What is the row of numbered circles called?
  - Visual hierarchy: What is it called when size, weight and color make you see the
    price first?
  - Focus indicator: The Tab key moved to this button. What is the blue outline
    called?
- The build refuses a question that holds the term's name, a word of it, or another
  name for it.
- **The four names:** the right one, then lookalikes that are terms, then terms of
  the same group, then others, in random order.
- **After an answer:** mark the right name and a wrong choice as in the design, by
  more than color. Then "It’s called" and the name highlighted, its meaning, and
  after a wrong answer also the chosen word's name and meaning. Say when the word
  returns. "Next question" goes on.
- **A round** has at most 8 questions: words that are due first, oldest first, then
  words not seen yet, in random order.
- **When words return:** a missed word returns after 1 day. Each right answer when it
  is due moves it on: 3, then 7, then 21 days. A right answer after the 21 days means
  it is learned. A wrong answer at any point starts again at 1 day. A word that was
  right the first time is not scheduled. Days are calendar days in the visitor's own
  time zone.
- **The end of a round** shows how many were right, lists the missed words with links
  to their pages, and says when the next word is due. If nothing is due and every word
  was seen, the page says so and offers "Practice anyway". That extra practice never
  moves a word further on, but a wrong answer starts it again at 1 day.
- **Progress** is in the browser's local storage and nowhere else. An answer is saved
  at once. If saving is blocked, practice still works and the page says that progress
  will not be kept. Saved data that is damaged, from the future, or about a term that
  no longer exists breaks nothing.
- The page always shows: "Your progress is saved only in this browser. Some browsers,
  such as Safari, may delete it if you don’t come back for a week."
- Keep the scheduling in one module with no page code, which takes the current time as
  an input.
- Added during the work: in a dark contrast theme the highlighted words on the term
  pages could not be read, a fault that was already live. It is fixed here for every
  highlighted word.
- Without JavaScript the page says that practice needs it and links to the gallery.

## Files you may change
- `content/terms/*.json`, only to add `question`
- `src/**`, `tests/**`

## Out of scope
New packages, fonts, visit records, new terms, search, the workflow,
documentation, `site/`. No commit, push or publishing.

## Steps
1. Add the questions and their rule.
2. Write the scheduling module and its tests.
3. Build the page and its tests.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | Each question shows one picture, its question and four different names with the right one among them, for every term | Tests |
| A2 | A missed word returns after 1, 3, 7 and 21 days, not a day sooner, and a wrong answer starts again at 1 | Tests of the module and, for the whole path, of the page with a simulated clock |
| A3 | Days follow the visitor's calendar, also over midnight and a clock change | Tests in at least two time zones |
| A4 | Progress survives closing the browser | A test that opens a new page with the same saved storage |
| A5 | Blocked storage and damaged, future or outdated data break nothing | Tests |
| A6 | The page says when a browser may delete progress | A test |
| A7 | The question and the wrong answer match the design at 1440 and 390, except for the decisions above | Compare with the design pictures |
| A8 | It works by mouse, touch and keyboard. After an answer and after "Next question" the focus is somewhere sensible, and a screen reader is told if the answer was right | Tests |
| A9 | Right and wrong differ by more than color, also under forced colors | Tests and a screenshot |
| A10 | The end of a round and "nothing due" show what the decisions say | Tests |
| A11 | No answer or progress is in any network request | A test that watches every request |
| A12 | Nothing on the page gives the answer away before choosing, including the picture's text and its description | A test over every term |
| A13 | No WCAG 2.2 A or AA problem found automatically, no browser error, no policy violation, and no sideways scrolling from 320 to 1440, in every state, also in a wide font | Tests |
| A14 | A term file without a question, or with its own name in it, stops the build | Tests |
| A15 | `npm run check` passes in the repository and in a clean copy | Run both |
| A16 | The owner finds practice useful | The owner answers |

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
