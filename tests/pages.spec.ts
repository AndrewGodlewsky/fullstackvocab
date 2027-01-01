// The pages in a real browser, served with the headers from deploy.yml, and
// Skeleton's example. Every test runs at computer size and at phone size with
// touch. The other examples are in examples.spec.ts.

import type { Frame, Locator, Page } from "@playwright/test";
import { GROUPS } from "../src/terms.mjs";
import { examplePage, expect, expectAccessible, HOME, openTerm, PRACTICE, SEARCH, searchPage, stopWaits, style, termPage, TERMS, test } from "./setup.ts";

const TERM = termPage("skeleton");
const EXAMPLE = examplePage("skeleton");
const term = TERMS.find(([id]) => id === "skeleton")![1];

// The parts of Skeleton's example, inside its frame on the term page.
function parts(page: Page) {
  const frame = page.frameLocator("iframe");
  return {
    skeleton: frame.getByRole("radio", { name: "Skeleton" }),
    spinner: frame.getByRole("radio", { name: "Spinner" }),
    loadAgain: frame.getByRole("button", { name: "Load again" }),
    people: frame.locator(".person"),
    shapes: frame.locator(".shapes"),
    turning: frame.locator(".spinner"),
    status: frame.getByRole("status"),
  };
}

type Showing = "list" | "shapes" | "spinner";

async function expectShowing(page: Page, showing: Showing) {
  const { people, shapes, turning } = parts(page);
  for (const [locator, visible] of [
    [people, showing === "list"],
    [shapes, showing === "shapes"],
  ] as const) {
    await expect(locator).toHaveCount(3);
    for (const item of await locator.all()) await expect(item).toBeVisible({ visible });
  }
  await expect(turning).toBeVisible({ visible: showing === "spinner" });
}

for (const path of ["/", HOME, SEARCH, PRACTICE, EXAMPLE]) {
  test(`${path} never scrolls sideways and loads without an error`, async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    await page.goto(path);
    for (const size of [width, 320, 600, 899, 900, 1100]) {
      await page.setViewportSize({ width: size, height });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(wide, `at ${size}`).toBeLessThanOrEqual(0);
    }
  });
}

test("the home page shows every term in its group, in order, with its picture and meaning", async ({ page }) => {
  await page.goto(HOME);
  const groups = await page.locator(".group").evaluateAll((sections) =>
    sections.map((section) => [
      section.querySelector("h2")!.textContent,
      [...section.querySelectorAll("h3")].map((heading) => heading.textContent!.trim()),
    ]),
  );
  expect(groups).toEqual([
    ["Tell people what is happening", ["Skeleton", "Empty state", "Toast"]],
    ["Let people choose", ["Combobox", "Segmented control"]],
    ["Show more without the clutter", ["Popover", "Progressive disclosure"]],
    ["Guide people through a page", ["Step indicator", "Visual hierarchy", "Focus indicator"]],
  ]);
  expect(groups.map(([group]) => group)).toEqual(GROUPS);

  for (const [id, { name, meaning, example }] of TERMS) {
    const card = page.locator(".card").filter({ has: page.getByRole("heading", { name, exact: true }) });
    await expect(card.getByRole("link")).toHaveAttribute("href", termPage(id));
    await expect(card.locator("p")).toHaveText(meaning);
    const picture = card.locator("img");
    await expect(picture).toHaveAttribute("src", `${examplePage(example.folder)}card.svg`);
    expect(await picture.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);
  }
});

for (const [id, term] of TERMS) {
  test(`${id}: the page has every part of the entry, with the example, name and meaning first`, async ({ page }) => {
    await page.goto(termPage(id));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(term.name);
    const text = await page.locator("main").innerText();
    for (const part of [
      ...term.phrases,
      term.meaning,
      ...term.lookalikes.flatMap(({ name, difference }) => [name ?? "", difference]),
      term.otherNames.text,
      term.goodToKnow ?? "",
      term.samplePrompt,
      term.example.instructions,
    ]) {
      expect(text).toContain(part);
    }
    expect(text.includes("Good to know")).toBe(term.goodToKnow !== undefined);
    expect(text.includes("An AI suggested this word. The sources above back it up.")).toBe(term.aiSuggested);

    const sources = await page.locator(".sources a").evaluateAll((links) =>
      links.map((link) => [link.textContent, link.getAttribute("href")]),
    );
    expect(sources).toEqual(
      term.sources.map(({ publisher, page, link }) => [page ? `${publisher}: ${page}` : publisher, link]),
    );
    // Two links with the same words would lead to different places.
    expect(new Set(sources.map(([words]) => words)).size).toBe(sources.length);

    for (const { term: other, difference } of term.lookalikes) {
      if (!other) continue;
      const row = page.locator("dl > div").filter({ hasText: difference });
      await expect(row.getByRole("link", { name: TERMS.find(([id]) => id === other)![1].name })).toHaveAttribute(
        "href",
        termPage(other),
      );
    }

    const top = async (locator: Locator) => (await locator.boundingBox())!.y;
    const frame = page.locator("iframe");
    await expect(frame).toHaveAttribute("title", term.example.shows);
    expect(await top(frame)).toBeLessThan(await top(page.locator("h1")));
    expect(await top(page.locator("h1"))).toBeLessThan(await top(page.locator(".meaning")));
  });

  // The only controls on the site without a mark, on purpose: the form that shows
  // what goes wrong without a focus indicator.
  const unmarked = id === "focus-indicator" ? ["Day", "Time", "Book"] : [];

  test(`${id}: every control can be reached and seen with the keyboard`, async ({ page }) => {
    await page.goto(termPage(id));
    const [outside, inside] = await Promise.all(page.frames().map(controlNames));
    // The example comes after the three links at the top of the page.
    const expected = [...outside.slice(0, 3), ...inside, ...outside.slice(3)];
    const stops = await tabThrough(page, expected.length);
    expect(stops.map(({ name }) => name)).toEqual(expected);
    expect(stops.filter(({ outlined }) => !outlined).map(({ name }) => name)).toEqual(unmarked);
  });
}

test("the menu leads to both parts of the site and says where you are", async ({ page }) => {
  const menu = page.getByRole("navigation", { name: "Main" });
  for (const [path, here, current] of [
    [HOME, "Browse", "Browse"],
    [SEARCH, "Browse", undefined],
    [TERM, "Browse", undefined],
    [PRACTICE, "Practice", "Practice"],
  ] as const) {
    await page.goto(path);
    await expect(menu.getByRole("link")).toHaveText(["Browse", "Practice"]);
    await expect(menu.locator("[aria-current=page]")).toHaveText(current ? [current] : []);
    // More than a color: the other link is not bold.
    for (const name of ["Browse", "Practice"]) {
      const weight = await style(menu.getByRole("link", { name }), "font-weight");
      expect(weight, `${name} on ${path}`).toBe(name === here ? "600" : "400");
    }
  }
  await menu.getByRole("link", { name: "Browse" }).click();
  await expect(page).toHaveURL(HOME);
  await menu.getByRole("link", { name: "Practice" }).click();
  await expect(page).toHaveURL(PRACTICE);
});

test("every card on the home page opens its term", async ({ page }) => {
  for (const [id, { name }] of TERMS) {
    await page.goto(HOME);
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(termPage(id));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  }
});

// The phone test taps; the computer test clicks.
test("Skeleton works by mouse or touch", async ({ page, hasTouch }) => {
  const press = (locator: Locator) => (hasTouch ? locator.tap() : locator.click());
  await openTerm(page, "skeleton");
  const example = parts(page);
  await expectShowing(page, "list");
  const photo = await example.people.first().locator("img").boundingBox();

  await press(example.loadAgain);
  await expectShowing(page, "shapes");
  await expect(example.status).toHaveText("Loading the list");
  expect(await example.shapes.first().locator("span").first().boundingBox()).toEqual(photo);
  await expectShowing(page, "list");
  await expect(example.status).toHaveText("The list has loaded");

  await press(page.frameLocator("iframe").getByText("Spinner", { exact: true }));
  await expect(example.spinner).toBeChecked();
  await expectShowing(page, "spinner");
  await expectShowing(page, "list");
  await press(example.loadAgain);
  await expectShowing(page, "spinner");
  await expectShowing(page, "list");
});

test("Skeleton works by keyboard", async ({ page }) => {
  await openTerm(page, "skeleton");
  const example = parts(page);
  for (let presses = 0; presses < 4; presses++) await page.keyboard.press("Tab");
  await expect(example.skeleton).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(example.loadAgain).toBeFocused();
  await page.keyboard.press("Enter");
  await expectShowing(page, "shapes");
  await expectShowing(page, "list");

  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("ArrowRight");
  await expect(example.spinner).toBeChecked();
  await expectShowing(page, "spinner");
  await expectShowing(page, "list");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expectShowing(page, "spinner");
  await expectShowing(page, "list");
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`Skeleton works with reduced motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openTerm(page, "skeleton");
    const example = parts(page);
    const moving = () => page.frames()[1].evaluate(() => document.getAnimations().length);
    for (const [choice, showing] of [
      [example.spinner, "spinner"],
      [example.skeleton, "shapes"],
    ] as const) {
      await choice.press("Space");
      await expectShowing(page, showing);
      // The other setting proves that this would notice something moving.
      if (reducedMotion === "reduce") expect(await moving()).toBe(0);
      else expect(await moving()).toBeGreaterThan(0);
      await expectShowing(page, "list");
    }
    expect(await moving()).toBe(0);
  });
}

test("the example's frame may only run scripts, and the policy holds inside it", async ({ page, errors }) => {
  await page.goto(TERM);
  await expect(page.locator("iframe")).toHaveAttribute("sandbox", "allow-scripts");
  const inside = await page.frames()[1].evaluate(async () => {
    const violation = new Promise<string>((resolve) =>
      document.addEventListener("securitypolicyviolation", (event) => resolve(event.effectiveDirective)),
    );
    const script = document.createElement("script");
    script.textContent = "document.body.dataset.ran = 'yes'";
    document.body.append(script);
    let reached = true;
    try {
      void window.parent.document;
    } catch {
      reached = false;
    }
    return { origin: self.origin, blocked: await violation, ran: document.body.dataset.ran, reached };
  });
  expect(inside).toEqual({ origin: "null", blocked: "script-src-elem", ran: undefined, reached: false });
  // Proves that a blocked script is one of the errors every test looks for.
  expect(errors.splice(0).join()).toContain("Content Security Policy");
});

test("an example opened directly is cut off from the site too", async ({ page }) => {
  await page.goto(EXAMPLE);
  const inside = await page.evaluate(() => {
    try {
      return { origin: self.origin, storage: typeof window.localStorage };
    } catch (error) {
      return { origin: self.origin, storage: (error as Error).name };
    }
  });
  expect(inside).toEqual({ origin: "null", storage: "SecurityError" });
  await page.getByRole("button", { name: "Load again" }).click();
  await expect(page.locator("main")).toHaveAttribute("data-showing", "skeleton");
  await expect(page.locator("main")).toHaveAttribute("data-showing", "list");
});

test("highlighted words can be read in light and dark contrast themes", async ({ page }) => {
  for (const path of [TERM, `${HOME}search/#q=little+box+that+pops+up`]) {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ forcedColors: "active", colorScheme });
      await page.goto(path);
      const mark = page.locator("main mark").first();
      await expect(mark).toBeVisible();
      const color = await style(mark, "color");
      // Chrome puts the page's color behind each word, whatever the mark's own is.
      expect(color).not.toBe(await style(page.locator("body"), "background-color"));
      expect(color).not.toBe(await style(mark, "background-color"));
    }
  }
});

// Windows contrast themes replace every background and border color.
test("Skeleton can be read with forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await openTerm(page, "skeleton");
  const example = parts(page);
  const card = await style(page.frameLocator("iframe").locator(".card"), "background-color");

  const labels = page.frameLocator("iframe").locator("label");
  const chosen = labels.filter({ hasText: "Skeleton" });
  const other = labels.filter({ hasText: "Spinner" });
  expect(await style(chosen, "background-color")).not.toBe(await style(other, "background-color"));
  expect(await style(chosen, "color")).not.toBe(await style(chosen, "background-color"));

  await example.loadAgain.press("Enter");
  await expectShowing(page, "shapes");
  for (const shape of await example.shapes.locator("span").all()) {
    expect(await style(shape, "background-color")).not.toBe(card);
  }

  await example.spinner.press("Space");
  await expectShowing(page, "spinner");
  const ring = example.turning.locator("span");
  // The ring shows against the card, and has a gap that can be seen turning.
  expect(await style(ring, "border-left-color")).not.toBe(card);
  expect(await style(ring, "border-top-color")).not.toBe(await style(ring, "border-left-color"));
});

test("the copy button copies the prompt and says so", async ({ page }) => {
  // Records the text, so that the test leaves the computer's clipboard alone.
  await page.addInitScript(() => {
    navigator.clipboard.writeText = async (text) => void (document.documentElement.dataset.copied = text);
  });
  await page.goto(TERM);
  // Tried again if needed: Chrome sends a click made in the same instant as a
  // scroll to where the example's frame was before it.
  await expect(async () => {
    await page.getByRole("button", { name: "Copy prompt" }).click();
    await expect(page.getByRole("status")).toHaveText("Copied", { timeout: 500 });
  }).toPass({ timeout: 5000 });
  await expect(page.locator("html")).toHaveAttribute("data-copied", term.samplePrompt);
});

test("the report link opens a new issue with the term's name", async ({ page }) => {
  await page.goto(TERM);
  const link = new URL((await page.getByRole("link", { name: "Report a mistake" }).getAttribute("href"))!);
  expect(link.origin + link.pathname).toBe("https://github.com/AndrewGodlewsky/fullstackvocab/issues/new");
  expect(link.searchParams.get("title")).toBe('Mistake in "Skeleton"');
});

test("the preview asks not to be listed, and the holding page does not", async ({ page }) => {
  for (const path of [HOME, SEARCH, PRACTICE, ...TERMS.flatMap(([id]) => [termPage(id), examplePage(id)])]) {
    const response = await page.goto(path);
    expect(response!.headers()["x-robots-tag"]).toBe("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  }
  expect((await page.goto("/"))!.headers()["x-robots-tag"]).toBeUndefined();
});

test("the automatic accessibility test finds nothing on the home page or in Skeleton", async ({ page }) => {
  await page.goto(HOME);
  await expectAccessible(page);
  await page.goto(EXAMPLE);
  await expectAccessible(page);
  await page.goto(TERM);
  await expectAccessible(page, true);

  // While it loads: the wait is cancelled, so that it cannot end during the test.
  const example = parts(page);
  await example.loadAgain.click();
  await stopWaits(page);
  await expectAccessible(page, true);
  await expectShowing(page, "shapes");
  await example.spinner.press("Space");
  await stopWaits(page);
  await expectAccessible(page, true);
  await expectShowing(page, "spinner");
});

// The names of the controls that Tab should stop at, in order. A group of radio
// buttons is one stop: the arrow keys move between them.
const controlNames = (frame: Frame) =>
  frame.locator("a, button, input, select, textarea").evaluateAll((elements) =>
    (elements as HTMLInputElement[])
      .filter((element) => element.checkVisibility() && element.tabIndex >= 0)
      .filter((element) => element.type !== "radio" || element.checked)
      .map((element) => (element.ariaLabel ?? element.labels?.[0]?.textContent ?? element.textContent!).trim()),
  );

// Presses Tab through the page. Returns the name of each control it stops at and
// whether it has a visible outline, and fails if one is off the screen.
async function tabThrough(page: Page, count: number) {
  const stops: { name: string; outlined: boolean }[] = [];
  for (let presses = 0; presses < count; presses++) {
    for (const frame of page.frames()) await frame.evaluate(() => void Object.assign(window, { before: document.activeElement }));
    await page.keyboard.press("Tab");
    // The focus takes a moment to move, above all into or out of the example.
    let frame = page.mainFrame();
    const moved = async () => {
      const inFrame = await page.evaluate(() => document.activeElement?.tagName === "IFRAME");
      frame = page.frames()[inFrame ? 1 : 0];
      return frame.evaluate(() => {
        const now = document.activeElement;
        const { before } = window as unknown as { before: Element | null };
        return now !== null && now !== before && now !== document.body && now.tagName !== "IFRAME";
      });
    };
    await expect.poll(moved, `Tab ${presses + 1} moves the focus`).toBe(true);
    const stop = await frame.evaluate(() => {
      const element = document.activeElement as HTMLInputElement;
      const label = element.labels?.[0];
      const styles = [
        getComputedStyle(element),
        getComputedStyle(element, "::after"),
        // A hidden radio button shows its outline on the label around it.
        ...(label?.contains(element) ? [getComputedStyle(label)] : []),
      ];
      return {
        name: (element.ariaLabel ?? label?.textContent ?? element.textContent!).trim(),
        outlined: styles.some((style) => style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2),
      };
    });
    // Checked again for a while, because the page scrolls just after the focus moves.
    const onScreen = () =>
      frame.evaluate(() => {
        const { top, bottom } = document.activeElement!.getBoundingClientRect();
        return top >= 0 && bottom <= window.innerHeight;
      });
    await expect.poll(onScreen, stop.name).toBe(true);
    stops.push(stop);
  }
  return stops;
}

test("the home page, the results and Skeleton have the controls they should, in order", async ({ page }) => {
  const names = async (count: number) => {
    const stops = await tabThrough(page, count);
    expect(stops.filter(({ outlined }) => !outlined)).toEqual([]);
    return stops.map(({ name }) => name);
  };
  await page.goto(HOME);
  const cards = await page.locator("h3").allInnerTexts();
  const box = ["Full Stack Vocab", "Browse", "Practice", "What does it look like, or what does it do?", "Find the word"];
  const tries = ["“dropdown you can type in”", "“too many options on one screen”"];
  expect(await names(7 + TERMS.length)).toEqual([...box, ...tries, ...cards]);

  await page.goto(searchPage("little box that pops up and goes away"));
  await expect(page.getByRole("heading", { name: "Popover" })).toBeVisible();
  expect(await names(7)).toEqual([...box, "Try it and learn it", "Popover"]);
  await page.goto(searchPage("xyzzy"));
  await page.reload(); // Starts from the top again: only the part after the # changed.
  await expect(page.getByText("No word matches that yet.")).toBeVisible();
  expect(await names(6)).toEqual([...box, "Browse every word"]);

  await page.goto(TERM);
  const publishers = term.sources.map(({ publisher }) => publisher);
  const expected = [
    "Full Stack Vocab",
    "Browse",
    "Practice",
    "Skeleton",
    "Load again",
    "Copy prompt",
    "Empty state",
    ...publishers,
    "Report a mistake",
  ];
  expect(await names(expected.length)).toEqual(expected);
});
