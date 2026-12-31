# Decision records

One file per big choice, so nobody has to guess why the project is the way it
is.

## When to write one

Write a record if any of these is true:

- The choice is hard to reverse.
- It affects several parts of the project.
- Someone will ask "why?" later.

## How

1. Copy [template.md](template.md) to `NNNN-short-title.md`, using the next free
   number.
2. Fill it in with status `proposed` and add a row to the index below.
3. Only the owner accepts a decision. Change the status to `accepted` after the
   owner says so, never before.
4. To change an accepted decision, write a new record. When the owner accepts
   it, set the old one to `superseded by NNNN`.

Keep the status in the file and the index the same.

## Index

| Number | Decision | Status | Date |
|---|---|---|---|
| [0001](0001-project-workflow.md) | Keep the project workflow in this repository | accepted; merge rule superseded by [0003](0003-merge-without-asking.md) | 2026-12-30 |
| [0002](0002-design-in-openpencil.md) | Design the website in OpenPencil | accepted | 2026-12-30 |
| [0003](0003-merge-without-asking.md) | Merge proven work without asking | accepted | 2026-12-31 |
| [0004](0004-build-with-astro.md) | Build the site with Astro and sandboxed examples | accepted | 2026-12-31 |
