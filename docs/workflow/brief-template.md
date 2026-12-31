# Brief template

A brief tells one worker what to do. The worker has not seen the chat, so
everything it needs must be in the brief or in a file the brief names. The
[workflow](README.md) says who writes it, when, and where to save it.

## Form

Copy everything in the block. Keep the headings in this order and keep the
deviation rule and "Report back" text as written.

```markdown
# Brief: <short title>

## Goal
<One or two sentences: what will be true afterwards, and for whom.>

## Context
<What the worker needs to know, with file paths, and a source for each fact
from outside the repository.>

## Decisions already made
<Each decision and why. The worker does not reopen these. If the owner approved
a commit, push, install, publishing or spending, quote the owner's words.>

## Files you may change
<Every file, including new ones.>

## Out of scope
<What to leave alone, even if it looks wrong.>

## Steps
<Numbered, in order.>

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | <one checkable statement> | <command and expected result, or an observation someone can repeat> |

## Lessons and mistakes that apply
<Ids and what each means here, or "none, checked on YYYY-MM-DD".>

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
```

## Writing criteria

- Put one statement in each row, so that each can pass or fail alone.
- Say what to run or look at and what the result must be. "Works well" cannot
  be checked.
- Name only commands that exist. [AGENTS.md](../../AGENTS.md) lists the
  project's checks. If none fits, describe an observation.
- For tone or visual design, the check can be "the owner confirms it".

## Example

An invented example. The files, format and dates are not real, and it does not
approve any work.

```markdown
# Brief: glossary entry format

## Goal
Writers have one page that says what a glossary entry contains, so that every
entry teaches a term the same way.

## Context
The site teaches the words of a domain so people can tell an AI what they want
built. AGENTS.md describes the project. No entry format exists yet.

## Decisions already made
- An entry has four fields: Term, Domain, Plain meaning, Example request.
  Example request is there because readers learn the word in order to use it.
- The page does not name a file format, because no stack has been chosen.

## Files you may change
- docs/content/entry-format.md (new)

## Out of scope
Writing real entries. Choosing how entries are stored or displayed.

## Steps
1. Define each field in one or two sentences.
2. Add one sample entry for "modal dialog" in the domain "web interfaces".
   Meaning to use: a window that blocks the rest of the page until it is closed.

## Acceptance criteria
| Id | What must be true | How it is checked |
|---|---|---|
| A1 | All four fields are defined | Read the page: each field name has its own definition |
| A2 | The sample entry fills in every field | Compare the sample with the field list: none missing or empty |
| A3 | The page names no framework, database or file format | Read the page: none is named |

## Lessons and mistakes that apply
None, checked on 2027-01-10.

## Deviation rule
(In a real brief, the full text from the form goes here.)

## Report back
(In a real brief, the full text from the form goes here.)
```
