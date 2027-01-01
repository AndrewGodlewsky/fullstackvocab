// Practice in a real browser. What is asked and when a word returns is in
// practice.test.mjs.

import type { Locator, Page } from "@playwright/test";
import { expect, expectAccessible, HOME, PRACTICE, style, termPage, TERMS, test } from "./setup.ts";

const SAVED = "Your progress is saved only in this browser. Some browsers, such as Safari, may delete it if you don’t come back for a week.";
const NOT_KEPT = "Your browser does not let this page save anything, so your progress will not be kept.";
const DONE = "Nothing is due, and you’ve seen every word.";

type Saved = Record<string, unknown>;
const ids = TERMS.map(([id]) => id);
const terms = Object.fromEntries(TERMS);

// Every word was seen, and none is due except the ones given. Day 1 is in 1970.
const onlyDue = (...words: string[]): Saved => ({
  ...Object.fromEntries(ids.map((id) => [id, "known"])),
  ...Object.fromEntries(words.map((id, index) => [id, { step: 0, due: index + 1 }])),
});

async function open(page: Page, saved?: Saved | string) {
  await page.goto(PRACTICE);
  if (!saved) return;
  const text = typeof saved === "string" ? saved : JSON.stringify(saved);
  await page.evaluate((value) => localStorage.setItem("practice", value), text);
  await page.reload();
}

const question = (page: Page) => page.locator("#question h2");
const choices = (page: Page) => page.locator(".choices button");
const choice = (page: Page, id: string) => choices(page).filter({ hasText: terms[id].name });
const verdict = (page: Page) => page.locator("#answer h3");
const returns = (page: Page) => page.locator("#returns");
const next = (page: Page) => page.locator("#next");
const again = (page: Page) => page.locator("#again");
// Screen readers read it aloud when it appears.
const notice = (page: Page) => page.getByRole("status").getByText(NOT_KEPT);
const end = (page: Page) => page.locator("#end");

const expectAsked = (page: Page, id: string) => expect(question(page)).toHaveText(terms[id].question);

async function askedId(page: Page) {
  await expect(question(page)).toBeVisible();
  const text = await question(page).textContent();
  return ids.find((id) => terms[id].question === text)!;
}

// For a moment after the page changes, it ignores the mouse and touch, but not keys.
// So the tests press keys, and the ones about the mouse and touch wait.
const wait = (page: Page) => page.waitForTimeout(700);

// Answers the question on the page and returns the word it was about.
async function give(page: Page, answer: "right" | "wrong", press = (button: Locator) => button.press("Enter")) {
  const id = await askedId(page);
  const button = answer === "right" ? choice(page, id) : choices(page).filter({ hasNotText: terms[id].name }).first();
  await press(button);
  await expect(verdict(page)).toHaveText(`${answer === "right" ? "Right" : "Wrong"}. It’s called ${terms[id].name}`);
  return id;
}

// Answers what is left of a round. Returns the words that were asked.
async function finish(page: Page, answers: (place: number) => "right" | "wrong" = () => "right") {
  const asked: string[] = [];
  for (let place = 0; !(await end(page).isVisible()); place++) {
    asked.push(await give(page, answers(place)));
    await next(page).press("Enter");
  }
  return asked;
}

const blockReading = (page: Page) =>
  page.addInitScript(() => {
    const get = () => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    };
    Object.defineProperty(window, "localStorage", { get });
  });

// As when the browser's storage is full.
const blockWriting = (page: Page) =>
  page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
    };
  });

// Lowercase words only, with a space on each side.
const words = (text: string) => ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

test("every term has its picture, its question and four names, and nothing gives the answer away", async ({ page }) => {
  for (const id of ids) {
    const { name, example, otherNames } = terms[id];
    await open(page, onlyDue(id));
    await expectAsked(page, id);

    const picture = page.locator(".picture img").filter({ visible: true });
    await expect(picture).toHaveCount(1);
    await expect(picture).toHaveAttribute("src", `${HOME}examples/${example.folder}/card.svg`);
    expect(await picture.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);

    const names = await choices(page).allTextContents();
    expect(new Set(names).size).toBe(4);
    expect(names).toContain(name);
    for (const shown of names) expect(TERMS.map(([, term]) => term.name)).toContain(shown);

    // All that shows or that a screen reader is told, except the four names. The
    // picture's address is left out, because neither reads it.
    const shown = await page.evaluate(() => {
      const found = [document.title, location.href];
      for (const element of document.querySelectorAll("body, body *:not(.choices, .choices *)")) {
        if (!element.checkVisibility()) continue;
        for (const { name, value } of element.attributes) if (name !== "src") found.push(value);
        for (const child of element.childNodes) if (child.nodeType === Node.TEXT_NODE) found.push(child.textContent!);
      }
      return found;
    });
    const drawing = await (await page.request.get(`${HOME}examples/${example.folder}/card.svg`)).text();
    shown.push(...[...drawing.matchAll(/>([^<]+)</g)].map(([, text]) => text));
    expect(shown.join()).toContain("Example for this question");
    const given = [name, ...name.split(" "), ...otherNames.names].filter((word) => words(shown.join(" ")).includes(words(word)));
    expect(given, id).toEqual([]);
    // Apart from its name, each of the four is the same.
    const markup = await choices(page).evaluateAll((buttons) => buttons.map((button) => button.outerHTML.replace(button.textContent!, "")));
    expect(new Set(markup).size).toBe(1);
  }
});

test("a wrong answer, by mouse or touch", async ({ page, hasTouch }) => {
  const press = (button: Locator) => (hasTouch ? button.tap() : button.click());
  await open(page, onlyDue("toast", "popover"));
  await expect(page.locator("#count")).toHaveText("1 of 2");
  await expect(page.locator("#answer")).toBeHidden();
  const other = choices(page).filter({ hasNotText: "Toast" }).first();
  const chosen = (await other.textContent())!;
  await press(other);

  await expect(choices(page).filter({ hasText: "Your answer" })).toHaveText([`${chosen} Your answer`]);
  await expect(choices(page).filter({ hasText: "Correct answer" })).toHaveText(["Toast Correct answer"]);
  for (const button of await choices(page).all()) await expect(button).toBeDisabled();
  await expect(verdict(page)).toBeFocused();
  await expect(page.getByRole("heading", { name: "Wrong. It’s called Toast", exact: true })).toBeVisible();
  await expect(verdict(page).locator("mark")).toHaveText("Toast");
  await expect(page.locator("#meaning")).toHaveText(terms.toast.meaning);
  const { meaning } = Object.values(terms).find(({ name }) => name === chosen)!;
  await expect(page.locator("#chosen")).toHaveText(`${chosen}: ${meaning}`);
  await expect(returns(page)).toHaveText("You’ll see this one again tomorrow.");
  for (const part of ["#meaning", "#chosen", "#returns"]) await expect(page.locator(part)).toBeVisible();
  // All of the answer fits on the screen.
  await expect(page.locator("#answer")).toBeInViewport({ ratio: 1 });

  await expect(next(page)).toHaveText("Next question");
  await wait(page);
  await press(next(page));
  await expectAsked(page, "popover");
  await expect(page.locator("#count")).toHaveText("2 of 2");
  await expect(question(page)).toBeFocused();
  await expect(question(page)).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#answer")).toBeHidden();
  for (const button of await choices(page).all()) await expect(button).toBeEnabled();

  // To the end, and on from there.
  await wait(page);
  await press(choice(page, "popover"));
  await expect(verdict(page)).toBeVisible();
  await wait(page);
  await press(next(page));
  await expect(end(page)).toBeVisible();
  await wait(page);
  await press(again(page));
  await expect(page.locator("#count")).toHaveText("1 of 8");
});

test("a right answer, by mouse or touch", async ({ page, hasTouch }) => {
  await open(page, { ...onlyDue(), toast: undefined });
  await give(page, "right", (button) => (hasTouch ? button.tap() : button.click()));
  await expect(choices(page).filter({ hasText: "Correct answer" })).toHaveText(["Toast Correct answer"]);
  await expect(page.getByText("Your answer")).toHaveCount(0);
  await expect(page.locator("#meaning")).toHaveText(terms.toast.meaning);
  await expect(page.locator("#chosen")).toBeHidden();
  await expect(returns(page)).toBeVisible();
  await expect(returns(page)).toHaveText("You know this one, so it won’t come back by itself.");
});

const readSaved = (page: Page) => page.evaluate(() => localStorage.getItem("practice"));

// The second click lands where the first one did, on whatever is there by then.
async function pressTwice(page: Page, button: Locator, byTouch: boolean, pause = 0) {
  await button.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await button.boundingBox())!;
  const [left, top] = [x + width / 2, y + height / 2];
  if (byTouch) await page.touchscreen.tap(left, top);
  else await page.mouse.click(left, top);
  if (pause) await page.waitForTimeout(pause);
  if (byTouch) await page.touchscreen.tap(left, top);
  else await page.mouse.click(left, top, { clickCount: pause ? 1 : 2 });
}

for (const [width, height] of [
  [1366, 768],
  [360, 740],
  [390, 664],
  [320, 568],
]) {
  test(`a double click or double tap does one thing, all through practice, at ${width}x${height}`, async ({ page, hasTouch }) => {
    test.slow(); // Waits for real, two times for each question.
    await page.setViewportSize({ width, height });
    await open(page, { toast: { step: 1, due: 1 } });
    const heading = end(page).getByRole("heading", { level: 2 });
    const expectOnlyTheQuestion = async (round: number, place: number, length: number) => {
      await expect(page.locator("#count")).toHaveText(`${place + 1} of ${length}`);
      await expect(page.locator("#answer")).toBeHidden();
      await expect(page.locator(".choices button:enabled")).toHaveCount(4);
      // Nothing was saved about a word that was not answered.
      expect(Object.keys(JSON.parse((await readSaved(page))!))).toHaveLength(Math.max(1, round * 8 + place));
      expect(await page.evaluate(() => String(getSelection()))).toBe("");
      await wait(page);
    };

    // A round of 8, and one of the 2 words that are left.
    for (const [round, length] of [8, 2].entries()) {
      for (let place = 0; place < length; place++) {
        await expectOnlyTheQuestion(round, place, length);
        // Each place on the screen in turn, and one slow pair in each round.
        await pressTwice(page, choices(page).nth(place % 4), hasTouch, place === 1 ? 250 : 0);
        await wait(page);
        await expect(page.locator("#count")).toHaveText(`${place + 1} of ${length}`);
        await expect(page.locator("#answer")).toBeVisible();
        await pressTwice(page, next(page), hasTouch, place === 0 ? 250 : 0);
      }
      await expect(heading).toBeFocused();
      await expect(heading).toHaveText(new RegExp(`of ${length} right`));
      await wait(page);
      await expect(page).toHaveURL(PRACTICE);
      await expect(again(page)).toHaveText(round === 0 ? "Next round" : "Practice anyway");
      await pressTwice(page, again(page), hasTouch);
    }
    await expect(page.locator("#count")).toHaveText("1 of 8");
    await expect(page.locator(".choices button:enabled")).toHaveCount(4);
    await expect(page.locator("#answer")).toBeHidden();
  });
}

test("a key works at once after a click or another key, and nothing looks disabled", async ({ page, hasTouch }) => {
  await open(page);
  await (hasTouch ? choices(page).first().tap() : choices(page).first().click());
  // All in one go, far faster than the page would let a second click through.
  const start = await page.evaluate(() => performance.now());
  await expect(next(page)).toBeEnabled();
  const looks = await next(page).evaluate((button) => [getComputedStyle(button).opacity, getComputedStyle(button).pointerEvents]);
  expect(looks).toEqual(["1", "auto"]);
  await page.evaluate(() => void document.addEventListener("click", () => (document.documentElement.dataset.clicked = String(performance.now()))));
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("#count")).toHaveText("3 of 8");
  const last = Number(await page.locator("html").getAttribute("data-clicked"));
  // Three changes of the page in less time than two quiet moments.
  expect(last - start).toBeLessThan(1200);
});

test("practice works with only the keyboard", async ({ page }) => {
  await open(page, onlyDue("toast", "popover"));
  await expectAsked(page, "toast");
  const names = await choices(page).allTextContents();
  for (const name of ["Full Stack Vocab", "Browse", "Practice", ...names]) {
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveText(name);
    expect(await style(page.locator(":focus"), "outline-style")).toBe("solid");
  }
  for (let place = 3; place > names.indexOf("Toast"); place--) await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Right. It’s called Toast", exact: true })).toBeFocused();
  // Enter again does nothing, so that an answer cannot be skipped by accident.
  await page.keyboard.press("Enter");
  await expect(verdict(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(next(page)).toBeFocused();
  await page.keyboard.press("Enter");

  await expectAsked(page, "popover");
  await expect(question(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(choices(page).first()).toBeFocused();
  await page.keyboard.press("Space");
  await expect(verdict(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(next(page)).toHaveText("Finish");
  await page.keyboard.press("Space");
  await expect(end(page).getByRole("heading", { level: 2 })).toBeFocused();
  const missed = await end(page).getByRole("link").count();
  for (let link = 0; link < missed; link++) await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(again(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(question(page)).toBeFocused();
  await expect(page.locator("#count")).toHaveText("1 of 8");
});

test.describe("with a simulated clock", () => {
  test.use({ timezoneId: "America/New_York" });
  // Day 6 is March 6, 2026. The clock changes on day 8.
  const goTo = (page: Page, day: number, time = "12:00:00") =>
    page.clock.setFixedTime(new Date(Date.parse(`2026-03-01T${time}-05:00`) + (day - 1) * 86_400_000 - (day > 7 ? 3_600_000 : 0)));

  test("a missed word returns after 1, 3, 7 and 21 days, and then is learned", async ({ page }) => {
    await goTo(page, 6);
    await open(page, onlyDue("toast"));
    await give(page, "wrong");
    await expect(returns(page)).toHaveText("You’ll see this one again tomorrow.");

    let day = 6;
    for (const [wait, later] of [
      [1, "You’ll see this one again in 3 days."],
      [3, "You’ll see this one again in 7 days."],
      [7, "You’ll see this one again in 21 days."],
      [21, "You know this one, so it won’t come back by itself."],
    ] as const) {
      // The last moment before, and the first moment of, the day it is due.
      await goTo(page, day + wait - 1, "23:59:59");
      await page.goto(PRACTICE);
      await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due tomorrow.`);
      day += wait;
      await goTo(page, day, "00:00:00");
      await page.goto(PRACTICE);
      await expectAsked(page, "toast");
      await give(page, "right");
      await expect(returns(page)).toHaveText(later);
    }
    await goTo(page, day + 300);
    await page.goto(PRACTICE);
    await expect(page.locator("#due")).toHaveText(`${DONE} No word is waiting to come back.`);
  });

  test("a wrong answer after some right ones starts again at 1 day", async ({ page }) => {
    await goTo(page, 6);
    await open(page, onlyDue("toast"));
    await give(page, "right");
    await expect(returns(page)).toHaveText("You’ll see this one again in 3 days.");
    await goTo(page, 9);
    await page.goto(PRACTICE);
    await give(page, "wrong");
    await expect(returns(page)).toHaveText("You’ll see this one again tomorrow.");
    await goTo(page, 10);
    await page.goto(PRACTICE);
    await give(page, "right");
    await expect(returns(page)).toHaveText("You’ll see this one again in 3 days.");
  });

  test("a word missed while the clock was ahead returns, and then after 1 day", async ({ page }) => {
    await goTo(page, 1000);
    await open(page, onlyDue("toast"));
    await give(page, "wrong");
    for (const day of [6, 7]) {
      await goTo(page, day);
      await page.goto(PRACTICE);
      await expectAsked(page, "toast");
    }
    await give(page, "right");
    await expect(returns(page)).toHaveText("You’ll see this one again tomorrow.");
  });

  test("a visit with the clock years behind changes nothing for the next visit", async ({ page }) => {
    await goTo(page, 6);
    const due = Date.UTC(2026, 2, 6) / 86_400_000 + 20;
    const saved = JSON.stringify({ ...onlyDue(), toast: { step: 3, due } });
    await open(page, saved);
    await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due in 20 days.`);
    await goTo(page, -2000);
    await page.goto(PRACTICE);
    await expectAsked(page, "toast");
    expect(await readSaved(page)).toBe(saved);
    await goTo(page, 6);
    await page.goto(PRACTICE);
    await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due in 20 days.`);
  });

  test("a page that stays open until the next day shows what is due then", async ({ page }) => {
    const comeBack = () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await goTo(page, 6);
    await open(page, onlyDue("toast"));
    await give(page, "wrong");
    await next(page).press("Enter");
    await comeBack();
    await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due tomorrow.`);
    await goTo(page, 7);
    await comeBack();
    await expect(page.locator("#due")).toHaveText("The next word is due today.");
    await expect(page.locator("#missed a")).toHaveText(["Toast"]);
    await expect(again(page)).toHaveText("Next round");

    await goTo(page, 6);
    await page.reload();
    await expect(again(page)).toHaveText("Practice anyway");
    await goTo(page, 7);
    await comeBack();
    await expectAsked(page, "toast");
  });
});

test.describe("in another time zone", () => {
  test.use({ timezoneId: "Pacific/Auckland" });

  test("a day ends at the visitor's midnight, also when the clock changes", async ({ page }) => {
    // 23:59 on April 4, 2026. The clock goes back an hour on April 5.
    await page.clock.setFixedTime(new Date("2026-04-04T23:59:00+13:00"));
    await open(page, onlyDue("toast"));
    await give(page, "wrong");
    await page.reload();
    await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due tomorrow.`);
    await page.clock.setFixedTime(new Date("2026-04-05T00:00:00+13:00"));
    await page.reload();
    await give(page, "right");
    await expect(returns(page)).toHaveText("You’ll see this one again in 3 days.");
    await page.clock.setFixedTime(new Date("2026-04-07T23:59:00+12:00"));
    await page.reload();
    await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due tomorrow.`);
    await page.clock.setFixedTime(new Date("2026-04-08T00:00:00+12:00"));
    await page.reload();
    await expectAsked(page, "toast");
  });
});

test("progress survives closing the page and the browser", async ({ page, context, browser }) => {
  await open(page, onlyDue("toast", "popover"));
  await give(page, "wrong");
  // Saved at once: nothing else is pressed before the page closes.
  await page.close();
  const other = await context.newPage();
  await other.goto(PRACTICE);
  await expectAsked(other, "popover");
  await expect(other.locator("#count")).toHaveText("1 of 1");
  await give(other, "right");

  const later = await browser.newContext({ storageState: await context.storageState() });
  const reopened = await later.newPage();
  await reopened.goto(`http://localhost:4330${PRACTICE}`);
  await expect(reopened.locator("#due")).toHaveText(`${DONE} The next word is due tomorrow.`);
  await later.close();
});

test("only the answered word is changed, also by a page that does not know every word", async ({ page }) => {
  // As if "new-1" and the others were published after this page was opened.
  const others = '"new-1":{"step":2,"due":30000},"new-2":"known","new-3":{"kind":"later"},"popover":[],"skeleton":{"step":3,"due":1e+300}';
  const saved = `{ ${others}, "toast": {"step":0, "due":1} }`; // The spaces show if it is written again.
  await open(page, saved);
  expect(await readSaved(page)).toBe(saved);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.reload();
  await expect(question(page)).toBeVisible();
  expect(await readSaved(page)).toBe(saved);

  // Skeleton cannot be due so late, so it is due now.
  const before = JSON.parse(saved);
  for (let place = 0; place < 2; place++) {
    const id = await give(page, "wrong");
    expect(["toast", "skeleton"]).toContain(id);
    const after = JSON.parse((await readSaved(page))!);
    expect(after[id].step).toBe(0);
    before[id] = after[id];
    expect(after).toEqual(before);
    await next(page).press("Enter");
  }
});

test("coming back to a page with nothing due changes nothing in storage", async ({ page }) => {
  const saved = JSON.stringify({ ...onlyDue(), "new-1": { step: 2, due: 30000 } });
  await open(page, saved);
  await expect(end(page)).toBeVisible();
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(await readSaved(page)).toBe(saved);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(["practice"]);
  // A new visitor leaves nothing behind before the first answer.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(question(page)).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("two pages open at once keep each other's answers", async ({ page, context }) => {
  await open(page, onlyDue("toast", "popover"));
  const other = await context.newPage();
  await other.goto(PRACTICE);
  await give(page, "wrong");
  await next(page).press("Enter");
  await give(other, "right");
  // Already moved to tomorrow by the first page, so this right answer moves nothing.
  await expect(returns(other)).toHaveText("You’ll see this one again tomorrow.");
  await give(page, "wrong");
  await page.reload();
  await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due tomorrow.`);
});

for (const [what, block] of Object.entries({ "all storage": blockReading, saving: blockWriting })) {
  test(`practice works when the browser blocks ${what}, and says so`, async ({ page }) => {
    await block(page);
    await open(page);
    await expect(notice(page)).toBeVisible();
    await expect(page.getByText(SAVED)).toBeVisible();
    const first = await give(page, "wrong");
    // Nothing promises a return that will not happen.
    await expect(returns(page)).toBeHidden();
    await next(page).press("Enter");
    const asked = [first, ...(await finish(page))];
    expect(new Set(asked).size).toBe(8);
    await expect(end(page).getByRole("heading", { level: 2 })).toHaveText("You got 7 of 8 right");
    await expect(page.locator("#missed a")).toHaveText([terms[first].name]);
    await expect(page.locator("#due")).toHaveText("");
    // While the page is open, it still knows what was seen.
    await again(page).press("Enter");
    expect([...asked, ...(await finish(page))].sort()).toEqual(ids);
    await expect(page.locator("#due")).toHaveText(DONE);
    await expect(notice(page)).toBeVisible();
  });
}

test("the notice appears when saving stops working during a round", async ({ page }) => {
  await open(page);
  await expect(notice(page)).toBeHidden();
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    document.documentElement.dataset.full = "yes";
    Storage.prototype.setItem = function (...item) {
      if (document.documentElement.dataset.full) throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
      setItem.apply(this, item);
    };
  });
  const first = await give(page, "wrong");
  await expect(notice(page)).toBeVisible();
  // When it works again, the answers from before are saved too.
  await page.evaluate(() => void delete document.documentElement.dataset.full);
  await next(page).press("Enter");
  const second = await give(page, "right");
  await expect(notice(page)).toBeHidden();
  expect(JSON.parse((await readSaved(page))!)).toEqual({ [first]: { step: 0, due: expect.any(Number) }, [second]: "known" });
});

test("a due word moves on by one step, also if reading is blocked for a moment during the round", async ({ page }) => {
  await page.clock.install({ time: new Date("2027-03-01T12:00:00") });
  await open(page, onlyDue());
  const today = await page.evaluate(() => Date.UTC(2027, 2, 1) / 86_400_000);
  await open(page, { ...onlyDue(), toast: { step: 1, due: today }, popover: { step: 0, due: today } });
  await page.evaluate(() => {
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    };
    Object.assign(window, { allowReading: () => void (Storage.prototype.getItem = getItem) });
  });
  const first = await give(page, "right");
  await expect(notice(page)).toBeVisible();
  await page.evaluate(() => (window as unknown as { allowReading: () => void }).allowReading());
  await next(page).press("Enter");
  const second = await give(page, "right");
  expect([first, second].sort()).toEqual(["popover", "toast"]);
  await expect(notice(page)).toBeHidden();
  const saved = JSON.parse((await readSaved(page))!);
  expect(saved.toast).toEqual({ step: 2, due: today + 7 });
  expect(saved.popover).toEqual({ step: 1, due: today + 3 });
});

test("a result page shows what another page has done since", async ({ page, context }) => {
  await open(page);
  await finish(page);
  await expect(again(page)).toHaveText("Next round");
  const other = await context.newPage();
  await other.goto(PRACTICE);
  expect(await finish(other)).toHaveLength(ids.length - 8);
  await page.evaluate(() => void document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.locator("#due")).toContainText(DONE);
  await expect(again(page)).toHaveText("Practice anyway");
});

test("damaged saved data, and words that no longer exist, break nothing", async ({ page }) => {
  for (const saved of ["{", "null", "[]", '"x"', "7", '{"toast":{"step":9,"due":1},"popover":[]}', '{"gone":{"step":0,"due":1}}']) {
    await open(page, saved);
    await expect(page.locator("#count"), saved).toHaveText("1 of 8");
    const id = await give(page, "wrong");
    const kept = JSON.parse((await readSaved(page))!);
    expect(kept[id].step, saved).toBe(0);
    await page.reload();
    await expect(page.locator("#count"), saved).toHaveText("1 of 8");
    expect(JSON.parse((await readSaved(page))!), saved).toEqual(kept);
  }
  await open(page, { ...onlyDue("toast"), gone: { step: 0, due: 1 } });
  await expectAsked(page, "toast");
  await expect(page.locator("#count")).toHaveText("1 of 1");
});

test("the end of a round shows the result, the missed words and what comes next", async ({ page }) => {
  await open(page);
  const first = await finish(page, (place) => (place === 2 || place === 5 ? "wrong" : "right"));
  expect(new Set(first).size).toBe(8);
  const heading = end(page).getByRole("heading", { level: 2 });
  await expect(heading).toHaveText("You got 6 of 8 right");
  await expect(heading).toBeFocused();
  const links = end(page).getByRole("link");
  await expect(links).toHaveText([terms[first[2]].name, terms[first[5]].name]);
  await expect(links.nth(0)).toHaveAttribute("href", termPage(first[2]));
  await expect(links.nth(1)).toHaveAttribute("href", termPage(first[5]));
  // Two words are still new.
  await expect(page.locator("#due")).toHaveText("The next word is due tomorrow.");
  await expect(again(page)).toHaveText("Next round");

  await again(page).press("Enter");
  const second = await finish(page);
  expect([...first, ...second].sort()).toEqual(ids);
  await expect(heading).toHaveText("You got 2 of 2 right");
  await expect(page.locator("#missed")).toBeHidden();
  await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due tomorrow.`);
  await expect(again(page)).toHaveText("Practice anyway");
});

test("words that are due come first, oldest first, before new ones", async ({ page }) => {
  await open(page, { toast: { step: 1, due: 20 }, popover: { step: 0, due: 3 }, skeleton: { step: 3, due: 11 }, combobox: "known" });
  const asked = await finish(page);
  expect(asked).toHaveLength(8);
  expect(asked.slice(0, 3)).toEqual(["popover", "skeleton", "toast"]);
  expect(asked).not.toContain("combobox");
});

test("when nothing is due, extra practice moves no word on, but a wrong answer starts it again", async ({ page }) => {
  const now = new Date("2026-06-10T12:00:00Z");
  const today = Date.UTC(2026, 5, 10) / 86_400_000;
  await page.clock.setFixedTime(now);
  const saved = Object.fromEntries(ids.map((id) => [id, { step: 2, due: today + 5 }]));
  await open(page, saved);
  await expect(end(page).getByRole("heading", { level: 2 })).toHaveText("You’re done for now");
  await expect(page.locator("#due")).toHaveText(`${DONE} The next word is due in 5 days.`);
  await expect(page.locator("#missed")).toBeHidden();

  const read = async () => JSON.parse((await readSaved(page))!);
  await again(page).press("Enter");
  await expect(page.locator("#count")).toHaveText("1 of 8");
  await give(page, "right");
  await expect(returns(page)).toHaveText("You’ll see this one again in 5 days.");
  await next(page).press("Enter");
  await finish(page);
  expect(await read()).toEqual(saved);

  await again(page).press("Enter");
  const missed = await give(page, "wrong");
  expect(await read()).toEqual({ ...saved, [missed]: { step: 0, due: today + 1 } });
});

test("no answer or progress is in any request, and it is kept nowhere else", async ({ page }) => {
  let sent: string[] = [];
  page.on("request", (request) => {
    // The browser asks for the icon only now and then.
    if (request.url().endsWith("/favicon.svg")) return;
    sent.push([request.method(), request.url(), request.postData(), JSON.stringify(request.headers())].join(" "));
  });
  page.on("websocket", (socket) => void sent.push(socket.url()));
  const visit = async (saved: Saved, answer: "right" | "wrong") => {
    await open(page, saved);
    await page.waitForLoadState("networkidle");
    sent = [];
    await page.reload();
    await page.waitForLoadState("networkidle");
    const loaded = sent.length;
    expect(loaded).toBeGreaterThan(ids.length);
    await finish(page, () => answer);
    await page.waitForLoadState("networkidle");
    // All is loaded before the first answer, and nothing after it.
    expect(sent.slice(loaded)).toEqual([]);
    for (const request of sent) expect(request).toMatch(/^GET [^?]* /);
    return [...sent].sort();
  };
  // The requests are the same whatever is due and however it is answered.
  const requests = await visit({}, "right");
  expect(await visit(onlyDue("toast"), "wrong")).toEqual(requests);
  expect(await visit(onlyDue("popover", "skeleton"), "right")).toEqual(requests);
  const kept = await page.evaluate(async () => [
    Object.keys(localStorage),
    sessionStorage.length,
    document.cookie,
    location.search + location.hash,
    (await indexedDB.databases()).length,
    (await caches.keys()).length,
  ]);
  expect(kept).toEqual([["practice"], 0, "", "", 0, 0]);
});

test("right and wrong differ by more than color, also with forced colors", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    for (const forcedColors of ["none", "active"] as const) {
      await page.emulateMedia({ forcedColors, colorScheme });
      await open(page, onlyDue("toast"));
      await give(page, "wrong");
      const right = choices(page).filter({ hasText: "Correct answer" });
      const wrong = choices(page).filter({ hasText: "Your answer" });
      const plain = choices(page).filter({ hasNotText: "answer" });
      await expect(plain).toHaveCount(2);
      await expect(plain.locator("svg")).toHaveCount(0);
      const shapes = [];
      for (const marked of [right, wrong]) {
        const background = await style(marked, "background-color");
        const icon = marked.locator("svg");
        await expect(icon).toBeVisible();
        shapes.push(await icon.locator("path").getAttribute("d"));
        expect(await style(icon, "stroke")).not.toBe(background);
        for (const part of [marked, marked.locator("small")]) expect(await style(part, "color")).not.toBe(background);
        expect(await style(marked, "border-top-width")).toBe("2px");
      }
      expect(shapes[0]).not.toBe(shapes[1]);
      expect(await style(plain.first(), "border-top-width")).toBe("1px");
      const name = verdict(page).locator("mark");
      expect(await style(name, "color")).not.toBe(await style(name, "background-color"));
      if (forcedColors === "active") {
        // Chrome puts the page's color behind each word.
        expect(await style(name, "color")).not.toBe(await style(page.locator("body"), "background-color"));
      }
    }
  }
});

const STATES: Record<string, (page: Page) => Promise<unknown>> = {
  "a question": (page) => open(page, onlyDue("progressive-disclosure", "toast")),
  "a wrong answer": async (page) => {
    await open(page, onlyDue("progressive-disclosure", "toast"));
    await give(page, "wrong");
  },
  "a right answer": async (page) => {
    await open(page, onlyDue("progressive-disclosure", "toast"));
    await give(page, "right");
  },
  "the end of a round": async (page) => {
    await open(page);
    await finish(page, (place) => (place < 2 ? "wrong" : "right"));
  },
  "nothing due": async (page) => {
    await open(page, onlyDue());
    await expect(page.locator("#due")).toContainText(DONE);
  },
  "blocked storage": async (page) => {
    await blockReading(page);
    await open(page);
    await give(page, "wrong");
    await expect(notice(page)).toBeVisible();
  },
};

for (const [state, reach] of Object.entries(STATES)) {
  test(`${state}: accessible, nothing is cut off at any width, and it says how long progress lasts`, async ({ page }) => {
    await reach(page);
    await expect(page.getByText(SAVED)).toBeVisible();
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
          for (const box of document.querySelectorAll("header a, .practice *")) {
            if (!box.checkVisibility() || box.matches(".hidden, progress, svg *")) continue;
            const { left, right } = box.getBoundingClientRect();
            if (left < 0 || right > innerWidth || (box.scrollWidth > box.clientWidth && box.clientWidth > 0)) {
              found.push(`${box.tagName} ${box.textContent!.trim()}`);
            }
          }
          return found;
        });
        expect(outside, `at ${width} in ${font || "the site's font"}`).toEqual([]);
      }
    }
  });
}

test("without JavaScript the page says so and leads to the gallery", async ({ browser, viewport }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport });
  const page = await context.newPage();
  await page.goto(`http://localhost:4330${PRACTICE}`);
  const note = page.locator(".no-script"); // Text inside <noscript> is not found by its words.
  await expect(note).toHaveText("Practice needs JavaScript. Browse every word instead.");
  await expect(note).toBeVisible();
  await expect(page.locator("#question, #end").filter({ visible: true })).toHaveCount(0);
  await note.locator("a").click();
  await expect(page.locator(".card")).toHaveCount(TERMS.length);
  await context.close();
});
