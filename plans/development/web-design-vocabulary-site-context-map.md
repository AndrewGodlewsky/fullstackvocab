# Web design vocabulary site - Context Map

**Goal:** A free website where people who build software with AI, but do not know
the right words, find the web design term they need and learn it well enough to
stop looking it up.
**Status:** drafted 2026-12-30, confirmed by the owner on 2026-12-31. The technology choice and four research items remain for the plan.

```mermaid
graph TD
  GOAL["GOAL: find the word, then remember it"]
  GOAL --> learner["learner"]
  GOAL --> finding["finding a term"]
  GOAL --> learning["learning a term"]
  GOAL --> content["200+ terms"]
  GOAL --> pipeline["pipeline"]
  GOAL --> site["website"]
  GOAL --> success["success measure"]
  finding --> phrases["everyday phrases"]
  finding --> search-quality["search target"]
  finding --> grouping["grouping"]
  phrases --> term-record["term record"]
  grouping --> term-record
  learning --> term-page["term page"]
  learning --> recall["recall practice"]
  recall --> progress["saved progress"]
  term-page --> examples["live examples"]
  term-page --> term-record
  examples --> non-visual["non-visual terms"]
  content --> rollout["batches"]
  content --> entry-rule["entry rule"]
  content --> sources["sources"]
  content --> prompt-test["prompt test"]
  sources --> source-rules["source rules"]
  content --> reuse-license["license"]
  rollout --> batch-review["batch review"]
  pipeline --> schedule["schedule"]
  pipeline --> budget["budget"]
  pipeline --> trust-gate["trust gate"]
  pipeline --> untrusted-text["untrusted text"]
  pipeline --> summary["run summary"]
  budget --> ai-access["AI access and cost"]
  prompt-test --> budget
  trust-gate --> autonomy["full publishing"]
  trust-gate --> batch-review
  autonomy --> checks["automatic checks"]
  autonomy --> off-limits["off limits"]
  autonomy --> repair["live repair"]
  autonomy --> rule-change["change merge rule"]
  off-limits --> pipeline-identity["pipeline account"]
  site --> stack["technology"]
  site --> hosting["hosting"]
  site --> look["look"]
  site --> access["accessibility"]
  site --> speed["speed"]
  site --> visitor-data["visitor data"]
  site --> reports["error reports"]
  site --> growth["later domains"]
  hosting --> domain["domain name"]
  hosting --> repair
  stack --> hosting
  examples --> access
  visitor-data --> untrusted-text
  visitor-data --> growth
  growth --> term-record
```

## Learner and learning

| node | why (edge) | status | how-to-fill |
|---|---|---|---|
| learner | Decides wording and which terms matter | resolved | Developer who builds with AI but is new to design. The owner is the first test user. |
| success | Tells us whether the first version works | resolved | The owner uses at least 20 terms from the site in their own prompts while building it |
| finding | People arrive without the word | resolved | Describe it in plain words, or browse a visual gallery |
| phrases | Search needs everyday wording to match | resolved | Each term stores phrases people might type; no AI call per search |
| search-quality | "Finds it" needs a number | resolved | the right term is in the top 3 for 8 of 10 test descriptions. If missed, add search by meaning. |
| grouping | The gallery needs an order a beginner understands | resolved | Group by what you are doing, such as "show a message". Store standard topic tags too. |
| learning | Looking a term up again and again is the problem to solve | resolved | See it first, then practice recalling it |
| term-page | This is where learning starts | resolved | Live example first, then the name and a one-line meaning |
| examples | The owner learns by seeing, not from definitions | resolved | One working example per term, at phone and computer size |
| non-visual | Some terms, such as "information architecture", cannot be shown as one component | resolved | show a before and after of a small page |
| recall | Remembering is the main goal | resolved | Practice is chosen. Details: show an example, pick from 4 names; missed terms return after 1, 3, 7 and 21 days. |
| progress | Practice must know what was missed | resolved | Saved in the visitor's browser. No accounts. |

## Content

| node | why (edge) | status | how-to-fill |
|---|---|---|---|
| content | Without good terms there is no site | resolved | Web design only at first, 200 or more terms |
| rollout | 200 finished examples at once would delay all feedback | resolved | Launch with 50, then add about 50 at a time |
| term-record | Search, pages, practice and the pipeline share it | resolved | Fields: name, other names, everyday phrases, one-line meaning, example, lookalikes, group, tags, sources with dates, sample prompt |
| entry-rule | Keeps out filler and invented words | resolved | 3 independent published sources, and it names something you would ask an AI to build or change. An AI may suggest words to look for, if 3 publishers then back the word up. Label those words. |
| sources | The pipeline needs somewhere to look | resolved | Web standards, MDN, public design systems, accessibility guides. Meanings in our own words, with links. |
| source-rules | Each site has its own terms for reuse and automated reading | needs-research | Read the license, terms and robots.txt of each source before the first run |
| batch-review | The owner approves content until the pipeline is trusted | resolved | An AI drafts, a separate AI reviews, the owner approves about 10 terms at a time in a preview |
| prompt-test | Checks the main claim that the right word improves results | resolved | 20 terms is chosen. 5 runs with and 5 without each term, judged without knowing which is which. |
| reuse-license | Others need to know what they may reuse | resolved | MIT for code, Creative Commons Attribution for terms |

## Pipeline

| node | why (edge) | status | how-to-fill |
|---|---|---|---|
| pipeline | Keeps terms current without constant effort | resolved | Adds, fixes and retires terms |
| schedule | Sets cost and review load | resolved | Monthly, once the first 200 terms are done |
| budget | The run must stop before it overspends | resolved | At most $25 a month for AI and services; it stops at the cap |
| ai-access | Unattended runs need an AI account that allows them | needs-research | Read the provider's pricing and terms; measure the cost of the first 10 terms |
| trust-gate | Publishing alone must be earned | resolved | Last 100 terms in a row approved, at least 95 unchanged, no serious error. The first 200 count. |
| autonomy | The owner wants it to run by itself once trusted | resolved | It may merge and deploy terms and site code |
| checks | They replace the owner's review | resolved | A failing change gets 2 fixes, then is skipped. Checks: 3 sources, working example, accessibility, links, build, second AI review. |
| off-limits | Otherwise it could remove its own limits | resolved | Spending cap, required checks, access keys and protection of main |
| pipeline-identity | GitHub must be able to enforce those limits | needs-research | Read GitHub docs on app permissions and rulesets; use an account that is not the owner's |
| repair | A bad release needs a way back | resolved | The pipeline repairs the live site for up to 30 minutes, then the last working version is restored |
| rule-change | Decision 0003 lets agents merge proven work without asking, but does not cover this pipeline | resolved | A new decision record limited to this pipeline, accepted before the trust gate opens |
| untrusted-text | Web pages and visitor searches could contain instructions aimed at the AI | resolved | treat as data only; the step that reads them has no keys and cannot publish |
| summary | The owner's view of what it did | resolved | Sent to chat after each run with 5 random terms to check. A serious error closes the trust gate. Uses a Discord channel. |

## Website

| node | why (edge) | status | how-to-fill |
|---|---|---|---|
| site | Where everything is used | resolved | Free forever; public when the first 50 terms are ready |
| stack | Decides how it is built and checked | needs-input | Compare 2 or 3 options in the plan. Default: mostly ready-made pages. The owner approves. |
| hosting | The site must reach the public | needs-research | Cloudflare from this GitHub repository. Read the Workers builds, limits and rollback docs. |
| domain | The site needs its address | resolved | fullstackvocab.com, active in the owner's Cloudflare account |
| look | Guides the first designs | resolved | Clean and visual, designed in OpenPencil |
| access | Everyone must be able to use every example | resolved | WCAG 2.2 level AA, keyboard use, reduced motion |
| speed | Slow pages lose people | resolved | main content visible within 2.5 seconds for 75% of visits |
| visitor-data | Shows what to improve | resolved | Visits and searches are chosen. No names, no tracking cookies, deleted after 90 days, a short privacy note |
| reports | Mistakes need a way in | resolved | A link on each term opens a GitHub issue |
| growth | Other software domains come later | resolved | Domain is a field on each term, so adding one needs no redesign. Choose the next from visitor searches. |
