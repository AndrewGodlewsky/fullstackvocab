# Brief: design the four screens

Unit 1 of [the plan](2026-12-31-first-version.md), which the owner approved on
2026-12-31: "yes, approve the plan and start with the designs".

## Goal
The owner can look at every main screen of the first version, at phone and
computer size, and say whether it looks right before any of it is built.

## Context
- Visitors are developers who build with AI and are new to design. They come to
  find a word they do not know, then to remember it.
- Content comes from `research/term-trial/entries.md`. Use real entries, never
  placeholder text.
- The holding page (`site/style.css`) uses a warm off-white background, near-black
  text and one blue accent. The owner has named no websites they like, so the
  style is ours to propose.

## Decisions already made
- Design in OpenPencil, in `design/fullstackvocab.fig` (decision 0002).
- Clean and visual. The live example comes first, then the name, then a one-line
  meaning. The owner learns by seeing, not by reading definitions.
- The gallery is grouped by what you are doing, such as "Show a message".
- Practice shows an example and 4 names to pick from.
- Light theme only in this unit. A dark theme can be proposed after the owner
  has chosen the look.

## Files you may change
- `design/fullstackvocab.fig`

## Out of scope
Code, the live site, new terms, a logo, icons or images from other sites.

## Steps
1. Set the colors, type sizes and spacing once and reuse them on every screen.
2. Draw the four screens at 1440 and 390 pixels wide:
   - **Home and gallery:** search first, then terms by group, each with a small
     picture of the example.
   - **Search results** for "little box that pops up and goes away": the best
     match first, with its example, and why it matched.
   - **Term page** for Toast: every part of its entry, and a "Report a mistake"
     link.
   - **Practice:** one question, and the same question after a wrong answer, with
     a short note that the browser may delete saved progress.
3. Save the file and export a picture of each screen for the owner, outside the
   repository.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | All four screens exist at 1440 and 390 wide, and practice also shows a wrong answer at both | List the frames in the file |
| A2 | Text has a contrast of at least 4.5:1 (3:1 at 24 px, or 18.66 px bold), and the edges and icons needed to use a control have 3:1 | Calculate from the colors in the file |
| A3 | Buttons, links in lists and answer choices are at least 44 px high on the phone screens | Read their sizes |
| A4 | No text is cut off, overlaps or runs outside its frame | Look at each exported picture |
| A5 | On the term page the example is above the name, which is above the meaning | Look at both sizes |
| A6 | Every word about a term matches `entries.md`, or shortens it without changing its meaning | Compare |
| A7 | The same colors, type sizes and spacing are used on every screen | List the values used |
| A8 | Right and wrong answers differ by more than color | Look at the practice pictures |
| A9 | The Toast page shows every part of its entry and a "Report a mistake" link, and practice shows the saved progress note | Compare with entry 3 in `entries.md` and look at both sizes |
| A10 | The owner says it looks right | The owner answers |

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
