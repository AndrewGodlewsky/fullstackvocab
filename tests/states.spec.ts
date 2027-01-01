// Every example in each of its main states, on its page.

import type { Page } from "@playwright/test";
import { expect, expectAccessible, openTerm, stopWaits, TERMS, test } from "./setup.ts";
import { STATES, type Reach } from "./states.ts";

// On each side of every width where a page or an example changes its layout.
const WIDTHS = [320, 360, 361, 390, 480, 619, 620, 799, 800, 899, 900, 1440];

test("every term's example has its states listed", () => {
  expect(Object.keys(STATES).sort()).toEqual(TERMS.map(([, { example }]) => example.folder).sort());
});

// Everything in the example that reaches outside its frame. A long list may
// scroll inside its own box, so its options are left out.
const outside = (page: Page) =>
  page.frames()[1].evaluate(() => {
    const { scrollWidth, scrollHeight } = document.documentElement;
    const found = scrollWidth > innerWidth || scrollHeight > innerHeight ? ["the page scrolls"] : [];
    for (const element of document.querySelectorAll("main, main :not([role=listbox] *, svg *)")) {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      if (left < -0.5 || top < -0.5 || right > innerWidth + 0.5 || bottom > innerHeight + 0.5)
        found.push(`${element.tagName} ${element.className} ${[left, top, right, bottom].map(Math.round)}`);
    }
    return found;
  });

for (const [id, { example }] of TERMS) {
  const states: Record<string, Reach> = { "how it opens": async () => {}, ...STATES[example.folder] };
  for (const [state, reach] of Object.entries(states)) {
    test(`${id}, ${state}: all of it shows, nothing moves and it is accessible`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openTerm(page, id);
      const frame = page.frames()[1];
      await frame.evaluate(() => {
        for (const type of ["animationstart", "transitionrun"])
          document.addEventListener(type, () => void (document.documentElement.dataset.moved = type));
      });
      await reach(page.frameLocator("iframe"));
      await stopWaits(page);

      await expectAccessible(page, true);
      const { height } = page.viewportSize()!;
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height });
        // Tried again: a popover moves to its new place just after the change.
        await expect.poll(() => outside(page), `at ${width}`).toEqual([]);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(wide, `the page at ${width}`).toBeLessThanOrEqual(0);
      }
      expect(await frame.evaluate(() => [document.documentElement.dataset.moved, document.getAnimations().length])).toEqual([undefined, 0]);
    });
  }
}
