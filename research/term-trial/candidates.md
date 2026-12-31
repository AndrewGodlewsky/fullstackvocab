# Candidates for the term trial

How the terms in [entries.md](entries.md) were found, and why the others were
left out. All pages were opened on 2026-12-31.

## How they were found

1. Most names came straight from the sources' own lists and guides:
   - component lists:
     [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/),
     [GOV.UK](https://design-system.service.gov.uk/components/),
     [USWDS](https://designsystem.digital.gov/components/overview/),
     [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/overview/components),
     [Ant Design](https://ant.design/components/overview/),
     [Primer](https://primer.style/product/components/) and
     [Fluent 2](https://fluent2.microsoft.design/components/web/react/);
   - the [MDN glossary](https://developer.mozilla.org/en-US/docs/Glossary) and
     its [layout cookbook](https://developer.mozilla.org/en-US/docs/Web/CSS/How_to/Layout_cookbook);
   - guides on patterns, layout, type and accessibility in the same sources.
2. The AI that did this research also searched the source text for design words
   it already knew, and kept a word only if a source used it. Two of the chosen
   ten came in this way: visual hierarchy and focus indicator. So did six of the
   rejected ones: target size, line length, inline validation, primary button,
   white space and hint text. Every other name below is also in a source's own
   list or is the name of one of its pages.
3. Each promising term was checked for three publishers that describe the same
   thing.

64 candidates are listed: 10 chosen and 54 rejected. "Two found" and "One
found" mean in the pages read for this trial, not everywhere on those sites.

## Chosen

| Term | Found at | Result | Kind | Reason |
|---|---|---|---|---|
| Skeleton | [Ant Design](https://ant.design/components/skeleton/), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/skeleton/usage/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/loading), [Primer](https://primer.style/product/components/skeleton-text/) | Chosen | Hard to describe | Four publishers. Without the word, people ask for a "loading screen" and may get a spinner. |
| Empty state | [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states), [Primer](https://primer.style/product/ui-patterns/empty-states/), [Ant Design](https://ant.design/docs/spec/research-empty/), [Fluent 2](https://fluent2.microsoft.design/onboarding/) | Chosen | Hard to describe | Four publishers. Easy to forget, so naming it adds something the page would lack. |
| Toast | [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/toast/usage/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/notification/guidelines), [Primer](https://primer.style/accessibility/patterns/accessible-notifications-and-messages/), [Ant Design](https://ant.design/components/message/) | Chosen | Easily confused | Four publishers. Often mixed up with a banner or a dialog. |
| Combobox | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/combobox_role), [USWDS](https://designsystem.digital.gov/components/combo-box/), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/combobox/usage/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/dropdown/guidelines), [Primer](https://primer.style/product/components/autocomplete/) | Chosen | Easily confused | Six publishers. Asking for a "dropdown" gives a list you cannot type in. |
| Segmented control | [Primer](https://primer.style/product/components/segmented-control/guidelines/), [Fluent 2](https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage/), [Ant Design](https://ant.design/components/segmented/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/content-switcher/guidelines) | Chosen | Easily confused, hard to describe | Four publishers, three names. Looks like tabs but does another job. |
| Popover | [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/popover/usage/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/popover/guidelines), [Ant Design](https://ant.design/components/popover/) | Chosen | Easily confused | Three publishers. Often mixed up with a tooltip or a dialog. |
| Step indicator | [USWDS](https://designsystem.digital.gov/components/step-indicator/), [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/progress-indicator/guidelines), [Ant Design](https://ant.design/components/steps/) | Chosen | Easily confused | Four publishers. Often mixed up with a progress bar. |
| Progressive disclosure | [Primer](https://primer.style/product/ui-patterns/progressive-disclosure/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/forms), [USWDS](https://designsystem.digital.gov/patterns/complete-a-complex-form/progress-easily/), [Ant Design](https://ant.design/docs/spec/reaction/) | Chosen | Hard to describe, not a single component | Four publishers. Changes how a whole form or page is planned. |
| Visual hierarchy | [Fluent 2](https://fluent2.microsoft.design/layout/), [Fluent 2](https://fluent2.microsoft.design/color/), [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview), [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview), [Ant Design](https://ant.design/docs/spec/contrast/) | Chosen | Hard to describe, not a single component | Three publishers. The word for "make the important part stand out". |
| Focus indicator | [W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible), [Primer](https://primer.style/accessibility/design-guidance/focus-management/), [GOV.UK](https://design-system.service.gov.uk/get-started/focus-states/) | Chosen | Hard to describe, not a single component | Four publishers. Often removed for looks, which leaves keyboard users lost. |

The mix the brief asks for:

| Kind | Needed | Chosen |
|---|---|---|
| Easily confused with another term | 3 | 5 |
| Hard to describe without the word | 3 | 6 |
| Not a single component | 2 | 3 |

## Rejected

21 of these start with "Found at three or more publishers" and are likely to
pass the source rule. They were not checked as closely as the chosen ten: only
that each page uses the word or another name for it, not that all pages mean the
same thing.

| Term | Found at | Result | Reason |
|---|---|---|---|
| Target size | [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Primer](https://primer.style/product/getting-started/foundations/responsive/), [USWDS](https://designsystem.digital.gov/components/pagination/) | Rejected | Found at three or more publishers. Kept for the next batch: ten were enough. USWDS says "touch target". |
| Gutter | [MDN](https://developer.mozilla.org/en-US/docs/Glossary/Gutters), [Fluent 2](https://fluent2.microsoft.design/layout/), [USWDS](https://designsystem.digital.gov/utilities/layout-grid/), [Ant Design](https://ant.design/components/grid/), [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview) | Rejected | Found at three or more publishers. Kept for the next batch. |
| Elevation | [Fluent 2](https://fluent2.microsoft.design/elevation/), [USWDS](https://designsystem.digital.gov/design-tokens/shadow/), [Ant Design](https://ant.design/docs/spec/shadow/) | Rejected | Found at three or more publishers. Kept for the next batch. |
| Skip link | [GOV.UK](https://design-system.service.gov.uk/components/skip-link/), [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a), [W3C](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) | Rejected | Found at three or more publishers. Kept for the next batch. Focus indicator already covers keyboard use here. |
| Line length | [USWDS](https://designsystem.digital.gov/design-tokens/typesetting/measure/), [Fluent 2](https://fluent2.microsoft.design/layout/), [Primer](https://primer.style/product/getting-started/foundations/typography/) | Rejected | Found at three or more publishers. Kept for the next batch. USWDS calls it "measure". |
| Inline validation | [Primer](https://primer.style/product/ui-patterns/forms/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/forms), [USWDS](https://designsystem.digital.gov/components/form/) | Rejected | Found at three or more publishers. Kept for the next batch. |
| Design token | [USWDS](https://designsystem.digital.gov/design-tokens/), [Fluent 2](https://fluent2.microsoft.design/design-tokens/), [Primer](https://primer.style/product/getting-started/foundations/typography/) | Rejected | Found at three or more publishers. It is about how code is organized, so it is hard to show on a page. |
| Primary button | [GOV.UK](https://design-system.service.gov.uk/components/button/), [Ant Design](https://ant.design/docs/spec/buttons/), [Primer](https://primer.style/product/components/button/guidelines/) | Rejected | Found at three or more publishers. Overlaps with visual hierarchy. GOV.UK calls it the "default button". |
| Truncation | [Primer](https://primer.style/accessibility/patterns/truncation/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/overflow-content), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/breadcrumb/usage/) | Rejected | Found at three or more publishers. Left out because developers know the word from code (my judgment). |
| Accordion | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/), [GOV.UK](https://design-system.service.gov.uk/components/accordion/), [USWDS](https://designsystem.digital.gov/components/accordion/) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). |
| Breadcrumb | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/), [MDN](https://developer.mozilla.org/en-US/docs/Glossary/Breadcrumb), [GOV.UK](https://design-system.service.gov.uk/components/breadcrumbs/) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). |
| Modal dialog | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [USWDS](https://designsystem.digital.gov/components/modal/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/modal/guidelines) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). |
| Tooltip | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/), [USWDS](https://designsystem.digital.gov/components/tooltip/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/tooltip/guidelines) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). Used as a lookalike instead. |
| Tabs | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [Ant Design](https://ant.design/components/tabs/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/tabs/guidelines) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). Used as a lookalike instead. |
| Pagination | [GOV.UK](https://design-system.service.gov.uk/components/pagination/), [USWDS](https://designsystem.digital.gov/components/pagination/), [Ant Design](https://ant.design/components/pagination/) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). |
| Card | [USWDS](https://designsystem.digital.gov/components/card/), [Ant Design](https://ant.design/components/card/), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/card/usage/) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). |
| Carousel | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/), [Ant Design](https://ant.design/components/carousel/), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/carousel/usage/) | Rejected | Found at three or more publishers. Left out because most developers already know it (my judgment). |
| Tag | [GOV.UK](https://design-system.service.gov.uk/components/tag/), [USWDS](https://designsystem.digital.gov/components/tag/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/tag/guidelines) | Rejected | Three publishers, but the line between tag and badge differs between sources. Needs more checking. |
| Drawer | [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/drawer/usage/), [Ant Design](https://ant.design/components/drawer/) | Rejected | Only two define it. Carbon mentions "side panels" but has no page for them in its component list. |
| Badge | [Ant Design](https://ant.design/components/badge/), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/badge/usage/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/status-indicators) | Rejected | Three publishers, but they differ. Carbon means a mark for something new on an icon. Fluent 2 means a short status label. Ant Design covers both. Needs more checking, together with tag. |
| White space | [Fluent 2](https://fluent2.microsoft.design/layout/), [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview) | Rejected | Two found. Partly covered by visual hierarchy. |
| Type scale | [GOV.UK](https://design-system.service.gov.uk/styles/type-scale/), [Fluent 2](https://fluent2.microsoft.design/typography/), [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview) | Rejected | Found at three or more publishers. Kept for the next batch. Fluent 2 calls it a "type ramp". |
| Hint text | [GOV.UK](https://design-system.service.gov.uk/components/text-input/), [USWDS](https://designsystem.digital.gov/components/input-mask/), [Primer](https://primer.style/product/components/form-control/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/text-input/guidelines) | Rejected | Found at three or more publishers. Kept for the next batch. Carbon calls it "helper text". |
| Overflow menu | [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/menu-buttons/guidelines), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/breadcrumb/usage/) | Rejected | Two found. |
| Proximity | [Ant Design](https://ant.design/docs/spec/proximity/), [Fluent 2](https://fluent2.microsoft.design/layout/) | Rejected | Two found. |
| Character count | [GOV.UK](https://design-system.service.gov.uk/components/character-count/), [USWDS](https://designsystem.digital.gov/components/character-count/), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/text-input/guidelines), [Primer](https://primer.style/product/components/autocomplete/) | Rejected | Found at three or more publishers. Kept for the next batch. Carbon and Primer say "character counter". |
| In-page navigation | [USWDS](https://designsystem.digital.gov/components/in-page-navigation/), [Ant Design](https://ant.design/components/anchor/) | Rejected | Two found. Ant Design calls it "Anchor". |
| Window splitter | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/), [Ant Design](https://ant.design/components/splitter/) | Rejected | Two found. |
| Perceived performance | [MDN](https://developer.mozilla.org/en-US/docs/Glossary/Perceived_performance), [Primer](https://primer.style/product/components/skeleton-text/) | Rejected | A goal, not a thing you ask for. The skeleton entry shows one way to reach it. |
| Product tour | [Ant Design](https://ant.design/components/tour/), [Primer](https://primer.style/product/ui-patterns/feature-onboarding/), [Fluent 2](https://fluent2.microsoft.design/onboarding/) | Rejected | All three cover guiding new users, but they describe different things: a tour, a teaching bubble and a teaching popover. |
| Content switcher | [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/content-switcher/guidelines) | Rejected | Same thing as segmented control. Listed there as another name. |
| Blankslate | [Primer](https://primer.style/product/components/blankslate/guidelines/) | Rejected | Same thing as empty state. Listed there as another name. |
| Progress indicator | [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/progress-indicator/guidelines), [Ant Design](https://ant.design/docs/spec/reaction/) | Rejected | One name for two things: steps in Carbon, loading in Ant Design. Explained under step indicator. |
| Toggletip | [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/toggletip/guidelines) | Rejected | One found. |
| Status indicator | [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/status-indicators) | Rejected | One found. |
| Error summary | [GOV.UK](https://design-system.service.gov.uk/components/error-summary/) | Rejected | One found that defines it. |
| Alert dialog | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/), [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alertdialog_role), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/dialog/usage/) | Rejected | Found at three or more publishers. Kept for the next batch. |
| Popconfirm | [Ant Design](https://ant.design/components/popconfirm/) | Rejected | One found. |
| Treegrid | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/), [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/treegrid_role) | Rejected | Two found. |
| Feed | [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/feed/), [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/feed_role) | Rejected | Two found. |
| Sticky footer | [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/How_to/Layout_cookbook/Sticky_footers) | Rejected | One found. |
| Affix | [Ant Design](https://ant.design/components/affix/) | Rejected | One found. |
| Masonry | [Ant Design](https://ant.design/components/masonry/) | Rejected | One found. |
| Transfer | [Ant Design](https://ant.design/components/transfer/) | Rejected | One found. |
| Cascader | [Ant Design](https://ant.design/components/cascader/) | Rejected | One found. |
| Summary list | [GOV.UK](https://design-system.service.gov.uk/components/summary-list/) | Rejected | One found. |
| Phase banner | [GOV.UK](https://design-system.service.gov.uk/components/phase-banner/) | Rejected | One found. |
| Exit this page | [GOV.UK](https://design-system.service.gov.uk/components/exit-this-page/) | Rejected | One found. |
| Inset text | [GOV.UK](https://design-system.service.gov.uk/components/inset-text/) | Rejected | One found. |
| Process list | [USWDS](https://designsystem.digital.gov/components/process-list/) | Rejected | One found. |
| Identifier | [USWDS](https://designsystem.digital.gov/components/identifier/) | Rejected | One found. |
| Input mask | [USWDS](https://designsystem.digital.gov/components/input-mask/) | Rejected | One found. |
| Information architecture | [MDN](https://developer.mozilla.org/en-US/docs/Glossary/Information_architecture) | Rejected | One found that defines it. It covers a whole site, not something you change on a page. |
| Progressive enhancement | [MDN](https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement) | Rejected | One found that defines it. It is a way of coding, not something you see. |

## What was hard

- **One thing, many names.** The segmented control has three names across its
  four sources. A combobox is an "Autocomplete" in Primer. Searching for one
  name misses the others.
- **The first counts were too low.** The first version missed Fluent 2's
  segmented control, because it is on the iOS pages and only the web ones were
  searched. It also missed sources for badge, hint text, alert dialog, treegrid,
  feed, type scale and character count. Other low counts may be wrong too.
- **One name, many things.** "Progress indicator" means steps in Carbon and
  loading in Ant Design. "Combobox" includes a kind you cannot type in at W3C
  and MDN. "Popover" is also an HTML attribute.
- **Ideas are harder than components.** Component lists are easy to read. Words
  like visual hierarchy have no page of their own, so the proof is spread over
  pages about spacing and type.
- **Copied wording between sources.** Fluent 2 and Carbon explain spacing in
  almost the same sentence, so those two may not be fully independent.
- **"Already known" is a guess.** Nine well-known terms were left out on
  judgment alone.
- **Sources disagree on advice.** Fluent 2 and Carbon explain how to use a
  toast. Primer says not to use one.

## What to change before doing 200

1. **Ask the owner which words are already known.** Send a plain list to tick
   before any writing starts.
2. **Decide what happens when names tie.** The rule has no answer for this. The
   first version of segmented control needed a tie-break.
3. **Search every source, under every name, before rejecting.** Collect the
   other names first. Include each source's phone app pages and the pages where
   a term is only one section.
4. **Consider more sources for ideas about layout, type and color.** The list
   is strong on components and weak on those. New sources need their license and
   `robots.txt` read first.
5. **Decide whether near-identical wording counts as two sources.**
6. **Store quotes and links as data, not as hand-written tables,** so a script
   can check links, quotes, copied wording and search phrases on every change.
7. **Recheck quotes on a schedule.** The pages are live and can change.
8. **Settle the W3C license question.** The brief marks it "not checked" for
   WCAG. This trial uses short quotes and links only.
