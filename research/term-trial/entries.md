# 10 web design words to try

A trial of what vocabulary entries could look like on the site. The examples
are described here, not built yet.

After reading, please answer:

1. Did you learn something?
2. Would you use these words when you ask an AI to build something?
3. Is anything confusing, missing or too long?

Each entry starts with what you might search for when you do not know the word.
The proof behind each one is in [evidence.md](evidence.md).

## 1. "grey boxes while the page loads"

- **You might also search for:** "fake version of the page before the real one
  shows up", "loading but not a spinning circle", "stop the page jumping when
  the data arrives"
- **The term:** **Skeleton**
- **Live example:** A list of three people, each with a photo, a name and a
  line of text. Press "Load again". Grey shapes appear in the same places, then
  turn into the real list. Switch to "Spinner" to see the same wait without
  them.
- **What it means:** Plain shapes, usually grey, that hold the place of content
  until it arrives.
- **Easily confused with:**
  - *Spinner*: a turning circle. It says "wait", but not what is coming.
  - *Empty state*: there is nothing to show. A skeleton means it is on its way.
- **Other names:** "Skeleton state" (Carbon). "Skeleton screen" and, for phone
  apps, "Shimmer" (Fluent 2, which also says "skeleton").
- **Sample prompt:** "While the orders table loads, show a skeleton with five
  rows in the same layout as the real table. Do not use a spinner."
- **Sources:**
  [Ant Design](https://ant.design/components/skeleton/),
  [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/skeleton/usage/),
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/loading),
  [Primer](https://primer.style/product/components/skeleton-text/)

## 2. "what to show when there is no data yet"

- **You might also search for:** "new users just see a blank page", "nothing
  here yet screen", "search found nothing, now what"
- **The term:** **Empty state**
- **Live example:** A small to-do app with no tasks. Switch between "Before", a
  bare white area, and "After", a short line saying why it is bare and an "Add
  your first task" button. Add a task and the list takes its place. Delete it
  and the help comes back.
- **What it means:** What a list or page shows when it has nothing in it, ideally
  with the reason and a next step.
- **Easily confused with:**
  - *Skeleton*: the content exists and is still loading.
  - *Error page*: the page you asked for could not be found or opened. An empty
    state sits where the content would be. It can fill a whole page, or explain
    that the content failed to load.
- **Other names:** "Blankslate" is Primer's component for it. "Empty" is Ant
  Design's.
- **Sample prompt:** "Design an empty state for the projects page. Say in one
  sentence what projects are for, and add one button to create the first one."
- **Sources:**
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states),
  [Primer](https://primer.style/product/ui-patterns/empty-states/),
  [Ant Design](https://ant.design/docs/spec/research-empty/),
  [Fluent 2](https://fluent2.microsoft.design/onboarding/)

## 3. "little 'Saved' box that pops up and goes away"

- **You might also search for:** "small box in the corner that disappears by
  itself", "tell people it worked without stopping them", "quick 'link copied'
  popup"
- **The term:** **Toast**
- **Live example:** A settings form. Press "Save" and a small "Settings saved"
  box slides into a corner, then leaves after a few seconds. Press "Save" three
  times to see the boxes stack. Switch to "Banner" to compare.
- **What it means:** A short update that floats over the page, usually for a few
  seconds.
- **Easily confused with:**
  - *Banner*: part of the page itself, so it covers nothing and scrolls with it.
    It stays until closed or fixed.
  - *Modal dialog*: blocks the page until you answer. A toast lets you carry on.
- **Other names:** "Toast notification" (Carbon). Ant Design has two: "Message"
  at the top center and "Notification" in a corner.
- **Good to know:** Safest for small, good-news updates. Fluent 2, Carbon and Ant
  Design allow error toasts, but Fluent 2 rules out critical messages and
  GitHub's Primer advises against toasts altogether. Some toasts stay until you
  close them.
- **Sample prompt:** "After saving, show a toast that says 'Settings saved' for
  five seconds. If saving fails, show the error in the form instead."
- **Sources:**
  [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/toast/usage/),
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/notification/guidelines),
  [Primer](https://primer.style/accessibility/patterns/accessible-notifications-and-messages/),
  [Ant Design](https://ant.design/components/message/)

## 4. "dropdown you can type in"

- **You might also search for:** "country list is too long to scroll", "pick
  from a list by typing the first letters", "select with a search box inside"
- **The term:** **Combobox**
- **Live example:** Two country fields side by side: a plain select and a
  combobox. Type "ger" in the combobox and the list shrinks to matches such as
  Germany and Algeria. Pick one with the mouse or the arrow keys. Then try to
  find the same country in the plain select.
- **What it means:** A text box joined to a list: type to shorten the list, then
  pick from it.
- **Easily confused with:**
  - *Select* or *dropdown*: you open it and choose. There is no typing box. It
    is fine for a short list.
  - *Search box*: finds pages or records. A combobox fills in one field.
- **Other names:** "Combo box" (USWDS, Carbon). "Autocomplete" (Primer). Ant
  Design's AutoComplete is looser: you can type anything, and the list only
  suggests. W3C and MDN also use "combobox" for a kind you cannot type in, so
  say that you want typing.
- **Good to know:** Some accept values that are not in the list, so say which
  you want. USWDS suggests considering a select for now, because its tests with
  assistive technology, such as screen readers, found problems.
- **Sample prompt:** "Make the country field a combobox. Filter the list as I
  type, only accept countries from the list, and make it work with the keyboard."
- **Sources:**
  [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/),
  [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/combobox_role),
  [USWDS](https://designsystem.digital.gov/components/combo-box/),
  [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/combobox/usage/),
  [Primer](https://primer.style/product/components/autocomplete/),
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/dropdown/guidelines)

## 5. "buttons stuck together where only one is on"

- **You might also search for:** "switch between list view and grid view", "day
  week month buttons on a calendar", "pill with two or three choices"
- **The term:** **Segmented control**
- **Live example:** A photo page with "List | Grid | Map" in one joined bar.
  Click a part. The highlight moves and the same photos change layout at once.
- **What it means:** A joined row of choices where one is always on, and picking
  another takes effect at once.
- **Easily confused with:**
  - *Tabs*: take you to different content. A segmented control shows the same or
    closely related content in another way.
  - *Toggle switch*: turns one thing on or off.
- **Other names:** "Segmented" (Ant Design), "Content switcher" (Carbon). USWDS's
  "segmented button group" can do the same job, but it is also used for joined
  buttons in general.
- **Sample prompt:** "Above the photos, add a segmented control with List, Grid
  and Map. Start on Grid and switch the view without reloading the page."
- **Sources:**
  [Primer](https://primer.style/product/components/segmented-control/guidelines/),
  [Fluent 2](https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage/),
  [Ant Design](https://ant.design/components/segmented/),
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/content-switcher/guidelines)

## 6. "small box that opens next to a button"

- **You might also search for:** "click a name and see a mini profile", "little
  floating card with links in it", "show filters without leaving the page"
- **The term:** **Popover**
- **Live example:** A comment with the writer's name. Click the name and a small
  card opens just below it, with a photo and a "Follow" button. Click elsewhere to
  close it. A help icon next to it shows a tooltip, so you can compare the two.
- **What it means:** A small box that opens beside the thing you clicked, with
  extra details or a few controls. Some also open when you point at it.
- **Easily confused with:**
  - *Tooltip*: a few words of plain text on hover or keyboard focus. Nothing in
    it can be clicked.
  - *Modal dialog*: opens over the page and blocks it until you finish.
- **Other names:** None found. Carbon's "toggletip" is a close relative: a small
  popover for extra help that opens on click, not on hover. In HTML, `popover`
  is also an attribute. It can put any element on top of the page.
- **Sample prompt:** "When I click a person's name, open a popover next to it
  with their photo, role and a Follow button. Close it on Escape or a click
  outside."
- **Sources:**
  [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/popover/usage/),
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/popover/guidelines),
  [Ant Design](https://ant.design/components/popover/)

## 7. "1, 2, 3 circles at the top of a checkout"

- **You might also search for:** "show how far along I am in a long form", "sign
  up split over several pages", "cart, address, payment, done bar"
- **The term:** **Step indicator**
- **Live example:** A checkout with "Cart, Address, Payment, Review" across the
  top. Press "Next" and "Back". Finished parts get a check mark and the current
  one stands out. On a phone it shrinks to "2 of 4: Address".
- **What it means:** A row of named stages showing what is done, where you are
  and what is left.
- **Easily confused with:**
  - *Progress bar*: fills up while the computer works. A step indicator moves
    when you finish something.
  - *Breadcrumb*: shows where a page sits in the site, not how far you have got.
- **Other names:** "Progress indicator" (Carbon), "Steps" (Ant Design). Careful:
  Ant Design uses "progress indicator" for loading signs.
- **Sample prompt:** "Split the sign-up form into four pages and add a step
  indicator at the top with the step names. Mark finished steps and highlight
  the current one."
- **Sources:**
  [USWDS](https://designsystem.digital.gov/components/step-indicator/),
  [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current),
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/progress-indicator/guidelines),
  [Ant Design](https://ant.design/components/steps/)

## 8. "too many options on one screen"

- **You might also search for:** "hide the advanced settings until someone needs
  them", "form looks scary because it is so long", "only ask the next question
  if they say yes"
- **The term:** **Progressive disclosure**
- **Live example:** A before and after of one delivery form. Before: 14 fields
  at once. After: 4 fields, plus "Add delivery notes" and a "This is a gift"
  box. Tick the box and only then do the gift fields appear.
- **What it means:** Show only what people need now, and reveal the rest when it
  becomes useful or they ask for it.
- **Easily confused with:**
  - *Accordion*: headings that open and close. It is one way to do this, not
    the idea itself.
  - *Progressive enhancement*: a coding approach. The basics work for everyone
    and newer browsers get extras.
- **Other names:** None found.
- **Good to know:** Do not hide what most people need. Primer says to use it
  sparingly.
- **Sample prompt:** "Use progressive disclosure on the settings page. Show the
  five most used settings and put the rest behind an 'Advanced' link."
- **Sources:**
  [Primer](https://primer.style/product/ui-patterns/progressive-disclosure/),
  [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/forms),
  [USWDS](https://designsystem.digital.gov/patterns/complete-a-complex-form/progress-easily/),
  [Ant Design](https://ant.design/docs/spec/reaction/)

## 9. "everything on the page looks equally important"

- **You might also search for:** "page feels flat and messy", "I do not know
  where to look first", "make the main thing stand out"
- **The term:** **Visual hierarchy**
- **Live example:** A before and after of one pricing page. Before: every line
  has the same size, weight and spacing. After: the price is big, the main
  button is the only filled one and the small print is quiet. Turn size, weight,
  color and space on one at a time to see what each one does.
- **What it means:** Using size, weight, color and space so people notice the
  most important thing first.
- **Easily confused with:**
  - *Heading levels* (`h1`, `h2`, `h3`): the structure in the code. Hierarchy is
    what the eye sees. You need both.
  - *Information architecture*: how content is organized across a whole site, so
    that people can find it.
- **Other names:** Often just "hierarchy" (Carbon). "Organizational hierarchy"
  (Ant Design).
- **Sample prompt:** "Improve the visual hierarchy of this page. The price comes
  first, then the Buy button, then the features. Use size, weight and space
  before adding any color."
- **Sources:**
  Fluent 2 ([layout](https://fluent2.microsoft.design/layout/),
  [color](https://fluent2.microsoft.design/color/)),
  Carbon ([spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview),
  [typography](https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview)),
  [Ant Design](https://ant.design/docs/spec/contrast/)

## 10. "outline around a button when I press Tab"

- **You might also search for:** "blue border that shows up on links", "can't
  tell where I am when using the keyboard", "is it OK to remove the outline in
  CSS"
- **The term:** **Focus indicator**
- **Live example:** The same small form twice. Put the mouse aside and press Tab.
  In the first form nothing shows where you are. In the second, a clear outline
  moves from field to field.
- **What it means:** The visible mark on the button, link or field that the
  keyboard will act on.
- **Easily confused with:**
  - *Hover effect*: follows the mouse, not the keyboard.
  - *Selected state*: shows which option is chosen. The keyboard can be on a
    different one.
- **Other names:** "Focus ring" (MDN uses both). "Focus state" (GOV.UK, Carbon)
  means the whole look of the item, including its outline.
- **Sample prompt:** "Give every link, button and field a clear focus indicator
  for keyboard users: a 2px outline that stands out from the background. Never
  remove an outline without replacing it."
- **Sources:**
  [W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html),
  [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible),
  [Primer](https://primer.style/accessibility/design-guidance/focus-management/),
  [GOV.UK](https://design-system.service.gov.uk/get-started/focus-states/)
