// The pages in a real browser, served with the headers from deploy.yml. Every
// test runs at computer size and at phone size with touch.

import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Locator, type Page } from "@playwright/test";
import term from "../content/terms/skeleton.json" with { type: "json" };

const HOME = "/preview/";
const TERM = "/preview/terms/skeleton/";
const EXAMPLE = "/preview/examples/skeleton/";

// Every test fails if the browser reports an error, which includes anything the
// security policy blocks, on the page or in the example's frame.
const test = base.extend<{ errors: string[] }>({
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

// The example's parts, inside its frame on the term page.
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

for (const path of ["/", HOME, TERM, EXAMPLE]) {
  test(`${path} never scrolls sideways and loads without an error`, async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    await page.goto(path);
    for (const size of [width, 320, 600, 899, 900, 1100]) {
      await page.setViewportSize({ width: size, height });
      for (const frame of page.frames()) {
        const wide = await frame.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(wide, `${frame.url()} at ${size}`).toBeLessThanOrEqual(0);
      }
      if (path === TERM) {
        const example = page.frames()[1];
        const cut = await example.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
        expect(cut, `the example is cut off at ${size}`).toBeLessThanOrEqual(0);
      }
    }
  });
}

test("the term page has every part of the entry, with the example, name and meaning first", async ({ page }) => {
  await page.goto(TERM);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(term.name);
  const text = await page.locator("main").innerText();
  for (const part of [
    ...term.phrases,
    term.meaning,
    ...term.lookalikes.flatMap(({ name, difference }) => [name, difference]),
    term.otherNames.text,
    term.samplePrompt,
    term.example.instructions,
  ]) {
    expect(text).toContain(part);
  }
  for (const { publisher, link } of term.sources) {
    await expect(page.getByRole("link", { name: publisher })).toHaveAttribute("href", link);
  }
  const top = async (locator: Locator) => (await locator.boundingBox())!.y;
  const frame = page.locator("iframe");
  await expect(frame).toHaveAttribute("title", term.example.shows);
  expect(await top(frame)).toBeLessThan(await top(page.locator("h1")));
  expect(await top(page.locator("h1"))).toBeLessThan(await top(page.locator(".meaning")));
});

test("the card on the home page opens the term", async ({ page }) => {
  await page.goto(HOME);
  await page.getByRole("link", { name: "Skeleton" }).click();
  await expect(page).toHaveURL(TERM);
});

// The phone test taps; the computer test clicks.
test("the example works by mouse or touch", async ({ page, hasTouch }) => {
  const press = (locator: Locator) => (hasTouch ? locator.tap() : locator.click());
  await page.goto(TERM);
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

test("the example works by keyboard", async ({ page }) => {
  await page.goto(TERM);
  const example = parts(page);
  for (let presses = 0; presses < 3; presses++) await page.keyboard.press("Tab");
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
  test(`the example works with reduced motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto(TERM);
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

// Windows contrast themes replace every background and border color.
test("the example can be read with forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto(TERM);
  const example = parts(page);
  const style = (locator: Locator, name: string) =>
    locator.evaluate((element, property) => getComputedStyle(element).getPropertyValue(property), name);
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
  for (const path of [HOME, TERM, EXAMPLE]) {
    const response = await page.goto(path);
    expect(response!.headers()["x-robots-tag"]).toBe("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  }
  expect((await page.goto("/"))!.headers()["x-robots-tag"]).toBeUndefined();
});

async function expectAccessible(page: Page, framed = false) {
  const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
  // Without preload: false, the tool requests the frame's stylesheets itself in a
  // way that the frame does not allow, and that counts as an error on the page.
  const builder = new AxeBuilder({ page }).options({ preload: false }).withTags(tags);
  const { violations, passes } = await builder.analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([]);
  // A target with two parts is inside a frame, so this proves the frame was read.
  if (framed) expect(passes.some(({ nodes }) => nodes.some(({ target }) => target.length > 1))).toBe(true);
}

test("the automatic accessibility test finds nothing", async ({ page }) => {
  await page.goto(HOME);
  await expectAccessible(page);
  await page.goto(EXAMPLE);
  await expectAccessible(page);
  await page.goto(TERM);
  await expectAccessible(page, true);

  // While it loads: the wait is cancelled, so that it cannot end during the test.
  const example = parts(page);
  const stopWait = () =>
    page.frames()[1].evaluate(() => {
      for (let timer = window.setTimeout(() => {}); timer > 0; timer--) window.clearTimeout(timer);
    });
  await example.loadAgain.click();
  await stopWait();
  await expectAccessible(page, true);
  await expectShowing(page, "shapes");
  await example.spinner.press("Space");
  await stopWait();
  await expectAccessible(page, true);
  await expectShowing(page, "spinner");
});

// Presses Tab through the page. Returns the name of each control it stops at,
// and fails if one has no visible outline.
async function tabThrough(page: Page, count: number) {
  const names: string[] = [];
  for (let presses = 0; presses < count; presses++) {
    await page.keyboard.press("Tab");
    const inFrame = await page.evaluate(() => document.activeElement?.tagName === "IFRAME");
    const { name, outlined, onScreen } = await page.frames()[inFrame ? 1 : 0].evaluate(() => {
      const element = document.activeElement as HTMLElement;
      const label = element.closest("label");
      const styles = [
        getComputedStyle(element),
        getComputedStyle(element, "::after"),
        ...(label ? [getComputedStyle(label)] : []),
      ];
      const box = (label ?? element).getBoundingClientRect();
      return {
        name: (label ?? element).textContent!.trim(),
        outlined: styles.some((style) => style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2),
        onScreen: box.top >= 0 && box.bottom <= window.innerHeight,
      };
    });
    expect({ name, outlined, onScreen }).toEqual({ name, outlined: true, onScreen: true });
    names.push(name);
  }
  return names;
}

test("every control can be reached and seen with the keyboard", async ({ page }) => {
  await page.goto(HOME);
  expect(await tabThrough(page, 3)).toEqual(["Full Stack Vocab", "Browse", "Skeleton"]);

  await page.goto(TERM);
  const publishers = term.sources.map(({ publisher }) => publisher);
  const expected = [
    "Full Stack Vocab",
    "Browse",
    "Skeleton",
    "Load again",
    "Copy prompt",
    ...publishers,
    "Report a mistake",
  ];
  expect(await tabThrough(page, expected.length)).toEqual(expected);
  const controls = await Promise.all(
    page.frames().map((frame) => frame.locator("a, button, input, select, textarea, [tabindex]").count()),
  );
  // The two choices share one stop: the arrow keys move between them.
  expect(controls[0] + controls[1] - 1).toBe(expected.length);
});
