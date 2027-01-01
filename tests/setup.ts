// What the browser tests share.

import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { readTerms } from "../src/terms.mjs";

export { expect };

export const HOME = "/preview/";
export const SEARCH = `${HOME}search/`;
export const PRACTICE = `${HOME}practice/`;
export const searchPage = (description: string) => `${SEARCH}#${new URLSearchParams({ q: description })}`;
export const termPage = (id: string) => `${HOME}terms/${id}/`;
export const examplePage = (id: string) => `${HOME}examples/${id}/`;

// Every term, under the name of its file.
export const TERMS = Object.entries(readTerms());

// Every test fails if the browser reports an error, which includes anything the
// security policy blocks, on the page or in the example's frame.
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (["error", "warning"].includes(message.type())) errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

// Opens a term's page, ready for a click on its example. For about a tenth of a
// second after a page loads, Chrome sends such a click to the page around the
// frame, so this waits until the example notices the pointer.
export async function openTerm(page: Page, id: string) {
  await page.goto(termPage(id));
  const { x, y, width, height } = (await page.locator("iframe").boundingBox())!;
  await expect(async () => {
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.move(x + width / 2, y + height / 2 + 1);
    expect(await page.frames()[1].evaluate(() => document.querySelector(":hover") !== null)).toBe(true);
  }).toPass({ timeout: 5000 });
  await page.mouse.move(0, 0);
}

// Stops every wait in the example, so that it stays as it is during a test.
export const stopWaits = (page: Page) =>
  page.frames()[1].evaluate(() => {
    for (let timer = window.setTimeout(() => {}); timer > 0; timer--) window.clearTimeout(timer);
  });

export const style = (locator: Locator, name: string) =>
  locator.evaluate((element, property) => getComputedStyle(element).getPropertyValue(property), name);

export async function expectAccessible(page: Page, framed = false) {
  const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
  // Without preload: false, the tool requests the frame's stylesheets itself in a
  // way that the frame does not allow, and that counts as an error on the page.
  const builder = new AxeBuilder({ page }).options({ preload: false }).withTags(tags);
  const { violations, passes } = await builder.analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([]);
  // A target with two parts is inside a frame, so this proves the frame was read.
  if (framed) expect(passes.some(({ nodes }) => nodes.some(({ target }) => target.length > 1))).toBe(true);
}
