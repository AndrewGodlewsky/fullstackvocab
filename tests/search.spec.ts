// The search box and the results, in a real browser. How words are matched is in
// search.test.mjs.

import type { Page } from "@playwright/test";
import { expect, expectAccessible, HOME, SEARCH, searchPage, termPage, TERMS, test } from "./setup.ts";

const BOX = "little box that pops up and goes away";
const ASK = "Describe what you picture: what it looks like or what it does.";
const NO_MATCH = "No word matches that yet. Try describing what it looks like or what it does.";

const field = (page: Page) => page.getByRole("textbox");
const button = (page: Page) => page.getByRole("button", { name: "Find the word" });
const nameOf = (id: string) => TERMS.find(([term]) => term === id)![1].name;

// Waits for the results of a description, and checks that everything agrees.
async function expectResults(page: Page, description: string, best: string) {
  await expect(page).toHaveTitle(`“${description}” - Search - Full Stack Vocab`);
  await expect(page.locator("#best h3")).toHaveText(nameOf(best));
  await expect(field(page)).toHaveValue(description);
  await expect(page).toHaveURL(searchPage(description));
}

async function expectMessage(page: Page, message: string) {
  await expect(page.locator("#message")).toHaveText(message);
  await expect(page.locator("#best, #others").filter({ visible: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Browse every word" })).toHaveAttribute("href", HOME);
}

test("typing and Enter, and typing and the button, show the results", async ({ page, hasTouch }) => {
  await page.goto(HOME);
  await field(page).fill(BOX);
  await field(page).press("Enter");
  await expectResults(page, BOX, "toast");

  await page.goto(HOME);
  await field(page).fill(BOX);
  await (hasTouch ? button(page).tap() : button(page).click());
  await expectResults(page, BOX, "toast");

  // The same on the results page itself.
  await field(page).fill("dropdown you can type in");
  await field(page).press("Enter");
  await expectResults(page, "dropdown you can type in", "combobox");
  // A phone's keyboard shows while the box has the focus, and would cover the results.
  await (hasTouch ? expect(field(page)).not.toBeFocused() : expect(field(page)).toBeFocused());
  await field(page).fill("grey boxes while the page loads");
  await (hasTouch ? button(page).tap() : button(page).click());
  await expectResults(page, "grey boxes while the page loads", "skeleton");
});

test("search works with only the keyboard", async ({ page }) => {
  await page.goto(HOME);
  for (let presses = 0; presses < 3; presses++) await page.keyboard.press("Tab");
  await expect(field(page)).toBeFocused();
  await page.keyboard.type(BOX);
  await page.keyboard.press("Tab");
  await expect(button(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expectResults(page, BOX, "toast");
});

test("the Try links show their results", async ({ page, hasTouch }) => {
  for (const [words, best] of [
    ["dropdown you can type in", "combobox"],
    ["too many options on one screen", "progressive-disclosure"],
  ]) {
    await page.goto(HOME);
    const link = page.getByRole("link", { name: words });
    await (hasTouch ? link.tap() : link.click());
    await expectResults(page, words, best);
    await page.goto(HOME);
    await link.press("Enter");
    await expectResults(page, words, best);
  }
});

test("reload, Back, Forward and a copied link show the same results", async ({ page, context }) => {
  await page.goto(HOME);
  await field(page).fill(BOX);
  await field(page).press("Enter");
  await expectResults(page, BOX, "toast");
  await page.reload();
  await expectResults(page, BOX, "toast");

  // Characters that mean something in an address come back as they were.
  const odd = "50% + 50% = grey & loading #1?";
  await field(page).fill(odd);
  await field(page).press("Enter");
  await expectResults(page, odd, "skeleton");
  await page.goBack();
  await expectResults(page, BOX, "toast");
  await page.goForward();
  await expectResults(page, odd, "skeleton");

  await page.getByRole("link", { name: "Try it and learn it" }).click();
  await expect(page).toHaveURL(termPage("skeleton"));
  await page.goBack();
  await expectResults(page, odd, "skeleton");

  const other = await context.newPage();
  await other.goto(page.url());
  await expectResults(other, odd, "skeleton");
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(HOME);
});

test("the results show each term's picture, name and meaning, and lead to it", async ({ page }) => {
  await page.goto(searchPage("button"));
  const best = page.locator("#best");
  await expect(best).toBeVisible();
  const cards = page.locator("#others li");
  await expect(cards).toHaveCount(2);
  for (const [result, id] of [
    [best, "segmented-control"],
    [cards.nth(0), "focus-indicator"],
    [cards.nth(1), "popover"],
  ] as const) {
    const [, { name, meaning }] = TERMS.find(([term]) => term === id)!;
    await expect(result.locator("h3")).toHaveText(name);
    await expect(result.locator("p").first()).toHaveText(meaning);
    await expect(result.getByRole("link")).toHaveAttribute("href", termPage(id));
    const picture = result.locator("img");
    await expect(picture).toHaveAttribute("src", `${HOME}examples/${id}/card.svg`);
    expect(await picture.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);
  }
  await cards.nth(0).click();
  await expect(page).toHaveURL(termPage("focus-indicator"));
});

test("the matching words are marked, and a match by name has no phrase", async ({ page }) => {
  await page.goto(searchPage(BOX));
  await expect(page.locator("#why p")).toHaveText("little ‘Saved’ box that pops up and goes away");
  await expect(page.locator("#why mark")).toHaveText(["little", "box that pops up and goes away"]);
  await field(page).fill("toast");
  await field(page).press("Enter");
  await expectResults(page, "toast", "toast");
  await expect(page.locator("#why")).toBeHidden();
});

test("a screen reader is told about every new result", async ({ page }) => {
  await page.goto(SEARCH);
  const status = page.getByRole("status");
  await expect(status).toHaveText(ASK);
  await expect(page).toHaveTitle("Search - Full Stack Vocab");
  for (const [description, told] of [
    [BOX, `Results for “${BOX}”: Toast, Popover.`],
    ["toast", "Results for “toast”: Toast."],
    // The same outcome as the one before, but still a change.
    ["toasts", "Results for “toasts”: Toast."],
    ["xyzzy", `Results for “xyzzy”: none. ${NO_MATCH}`],
    ["asdfgh", `Results for “asdfgh”: none. ${NO_MATCH}`],
  ]) {
    await field(page).fill(description);
    await field(page).press("Enter");
    await expect(status).toHaveText(told, { useInnerText: true });
    await expect(page).toHaveTitle(`“${description}” - Search - Full Stack Vocab`);
  }
});

test("nothing typed, no match, nonsense and 1,000 letters", async ({ page }) => {
  await page.goto(HOME);
  await button(page).click();
  await expect(page).toHaveURL(`${SEARCH}#q=`);
  await expectMessage(page, ASK);
  await page.goto(SEARCH);
  await expectMessage(page, ASK);

  for (const nothing of ["flurb wobbleton zindle", "asdf qwer zxcv", "x".repeat(1000)]) {
    await field(page).fill(nothing);
    await field(page).press("Enter");
    await expect(page).toHaveTitle(`“${nothing}” - Search - Full Stack Vocab`);
    await expectMessage(page, NO_MATCH);
  }
  await field(page).fill("   ");
  await field(page).press("Enter");
  await expectMessage(page, ASK);

  const long = "grey boxes while the page loads ".repeat(32).slice(0, 1000).trim();
  await field(page).fill(long);
  await field(page).press("Enter");
  await expectResults(page, long, "skeleton");
  // A link that someone cut in the middle of an encoded character.
  await page.goto(`${SEARCH}#q=toast%E2%80`);
  await expect(page.locator("#best h3")).toHaveText("Toast");
});

test("what is typed is in no request", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", async (request) => {
    sent.push([request.url().split("#")[0], request.postData(), JSON.stringify(request.headers())].join(" "));
  });
  page.on("websocket", (socket) => sent.push(socket.url()));
  await page.goto(HOME);
  await field(page).pressSequentially("zebra popup");
  await field(page).press("Enter");
  await expectResults(page, "zebra popup", "toast");
  await field(page).fill("quokka dropdown");
  await button(page).click();
  await expectResults(page, "quokka dropdown", "combobox");
  await page.reload();
  await expectResults(page, "quokka dropdown", "combobox");
  await page.getByRole("link", { name: "Try it and learn it" }).click();
  await expect(page).toHaveURL(termPage("combobox"));
  await page.waitForLoadState("networkidle");

  expect(sent.some((request) => request.includes(SEARCH))).toBe(true);
  expect(sent.filter((request) => /zebra|quokka/i.test(request))).toEqual([]);
  // Nothing is kept in the browser either.
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ""]);
});

test("the form cannot send what is typed, even before the script is ready", async ({ page }) => {
  for (const path of [HOME, SEARCH]) {
    await page.goto(path);
    expect(await page.locator(".search form").evaluate((form: HTMLFormElement) => [...new FormData(form)])).toEqual([]);
    await expect(page.locator(".search form")).not.toHaveAttribute("action");
    await expect(field(page)).not.toHaveAttribute("name");
  }
});

test("markup in a description is only text", async ({ page }) => {
  const markup = `<img src=x onerror=toast()><b id=injected>toast notification</b>`;
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto(HOME);
  await field(page).fill(markup);
  await field(page).press("Enter");
  await expectResults(page, markup, "toast");
  await expect(page.locator("#summary")).toContainText(markup);
  await page.goto(searchPage("<script>xyzzy()</script>"));
  await expectMessage(page, NO_MATCH);
  await expect(page.locator("#injected, main img[src=x]")).toHaveCount(0);
  expect(requests.filter((url) => url.endsWith("/x"))).toEqual([]);
});

const STATES = {
  "the home page": HOME,
  "nothing typed": SEARCH,
  "no match": searchPage("xyzzy"),
  "one result": searchPage("toast"),
  "two results": searchPage(BOX),
  "three results": searchPage("button"),
  "1,000 letters": searchPage("x".repeat(1000)),
};

for (const [state, address] of Object.entries(STATES)) {
  test(`${state}: accessible, and nothing is cut off at any width`, async ({ page }) => {
    await page.goto(address);
    await expect(page).toHaveTitle(address === HOME ? /^Full Stack Vocab/ : address === SEARCH ? "Search - Full Stack Vocab" : /^“/);
    await expectAccessible(page);
    const { height } = page.viewportSize()!;
    // The site's own font, and a wide one like those of other computers.
    for (const font of ["", "Verdana, 'DejaVu Sans'"]) {
      await page.evaluate((name) => {
        for (const use of ["--font-body", "--font-heading"]) document.documentElement.style.setProperty(use, name);
      }, font);
      for (const width of [320, 360, 390, 599, 600, 768, 899, 900, 1100, 1440]) {
        await page.setViewportSize({ width, height });
        const outside = await page.evaluate(() => {
          const found = document.documentElement.scrollWidth > innerWidth ? ["the page scrolls"] : [];
          // A card cuts off what does not fit in it.
          for (const card of document.querySelectorAll(".card, .best, .main-button")) {
            if (card.scrollWidth > card.clientWidth || card.scrollHeight > card.clientHeight) found.push(card.textContent!.trim());
          }
          return found;
        });
        expect(outside, `at ${width} in ${font || "the site's font"}`).toEqual([]);
      }
    }
  });
}

test("without JavaScript there is no search box, and the gallery works", async ({ browser, viewport }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport });
  const page = await context.newPage();
  await page.goto(`http://localhost:4330${HOME}`);
  await expect(page.locator(".card")).toHaveCount(TERMS.length);
  for (const gone of [field(page), button(page), page.getByText("Try:"), page.getByText("Describe what you want")]) {
    await expect(gone).toBeHidden();
  }
  await page.getByRole("link", { name: "Toast" }).click();
  await expect(page).toHaveURL(new RegExp(`${termPage("toast")}$`));

  await page.goto(`http://localhost:4330${SEARCH}`);
  await expect(field(page)).toBeHidden();
  const note = page.locator(".no-script"); // Text inside <noscript> is not found by its words.
  await expect(note).toBeVisible();
  await note.locator("a").click();
  await expect(page.locator(".card")).toHaveCount(TERMS.length);
  await context.close();
});
