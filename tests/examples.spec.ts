// What each example does to teach its word: Skeleton's is in pages.spec.ts. Each
// test runs with a mouse on the computer and with touch on the phone, and again
// with the keyboard.

import type { FrameLocator, Locator, Page } from "@playwright/test";
import { expect, openTerm, style, test } from "./setup.ts";

type Way = { press: (control: Locator) => Promise<void>; choose: (name: string) => Promise<void>; keyboard: boolean };
type Parts = Way & { page: Page; example: FrameLocator; hasTouch: boolean };

// Runs a test on a term's page, once by mouse or touch and once by keyboard.
function works(id: string, what: string, body: (parts: Parts) => Promise<void>) {
  for (const keyboard of [false, true]) {
    test(`${id} by ${keyboard ? "keyboard" : "mouse or touch"}: ${what}`, async ({ page, hasTouch }) => {
      // Lets a test skip ahead, instead of waiting for a toast to leave.
      await page.clock.install();
      await openTerm(page, id);
      const example = page.frameLocator("iframe");
      const point = (locator: Locator) => (hasTouch ? locator.tap() : locator.click());
      const press = (control: Locator) => (keyboard ? control.press("Enter") : point(control));
      const choose = (name: string) =>
        keyboard
          ? example.getByRole("radio", { name }).press("Space")
          : point(example.locator(".switch label").filter({ hasText: name }));
      await body({ page, example, hasTouch, keyboard, press, choose });
    });
  }
}

const box = async (locator: Locator) => {
  const { x, y, width, height } = (await locator.boundingBox())!;
  return { left: x, top: y, right: x + width, bottom: y + height, width, height };
};

type Box = Awaited<ReturnType<typeof box>>;

works("empty-state", "the help shows only while there are no tasks, and only after", async (parts) => {
  const { example, press, choose, keyboard } = parts;
  const help = example.getByText("No tasks yet");
  const tasks = example.getByRole("listitem");
  const add = example.getByRole("button", { name: "Add your first task" });
  const card = example.locator(".card");

  await expect(help).toBeVisible();
  await expect(add).toBeVisible();
  await choose("Before");
  expect((await card.innerText()).trim()).toBe("To do");
  await choose("After");

  await press(add);
  await expect(tasks).toHaveCount(1);
  await expect(help).toBeHidden();
  const another = example.getByRole("button", { name: "Add another task" });
  if (keyboard) await expect(another).toBeFocused();
  await press(another);
  await press(another);
  await expect(tasks).toHaveCount(3);
  await expect(another).toBeHidden();

  // The keyboard is never left on a button that is gone.
  const remove = example.getByRole("button", { name: "Delete" });
  await expect(remove.last()).toBeFocused();
  for (const left of [2, 1, 0]) {
    await press(remove.first());
    await expect(tasks).toHaveCount(left);
  }
  await expect(help).toBeVisible();
  await expect(add).toBeFocused();
});

works("toast", "toasts float, stack and leave; a banner pushes the page down and stays", async (parts) => {
  const { page, example, press, choose } = parts;
  const save = example.getByRole("button", { name: "Save" });
  const toasts = example.locator(".toasts .message");
  const banner = example.locator(".banners .message");
  const form = example.getByRole("heading", { name: "Settings" });
  const before = await box(form);

  // A screen reader says what is added to a status that was there from the start.
  const spoken = example.getByRole("status").and(example.locator(".toasts"));
  await expect(spoken).toBeEmpty();
  await press(save);
  await expect(toasts).toHaveText(["Settings saved"]);
  await expect(spoken).toHaveText("Settings saved");
  // Only the new one is said, not the whole stack again.
  await expect(spoken).toHaveAttribute("aria-atomic", "false");
  await expect(save).toBeFocused();
  await press(save);
  await press(save);
  await expect(toasts).toHaveCount(3);
  await expect(save).toBeFocused();
  expect(await box(form)).toEqual(before);
  // Once they have slid in, they are one above the other in the corner.
  const inPlace = () =>
    expect(async () => {
      const [card, field, button, ...stack] = await Promise.all(
        [example.locator(".card"), example.getByRole("textbox"), save, ...(await toasts.all())].map(box),
      );
      expect(card.right - stack[2].right).toBeLessThan(30);
      expect(card.bottom - stack[2].bottom).toBeLessThan(30);
      expect(stack[0].bottom).toBeLessThan(stack[1].top);
      expect(stack[1].bottom).toBeLessThan(stack[2].top);
      // They cover neither the field nor the button.
      expect(stack[0].top).toBeGreaterThan(field.bottom);
      expect(stack[0].left > button.right || stack[0].top > button.bottom).toBe(true);
    }).toPass({ timeout: 2000 });
  await inPlace();
  await page.setViewportSize({ width: 320, height: 800 });
  await inPlace();

  await page.clock.runFor(6000);
  await expect(toasts).toHaveCount(0);

  await choose("Banner");
  const without = await box(form);
  await press(save);
  await expect(banner).toBeVisible();
  await expect(toasts).toHaveCount(0);
  expect((await box(form)).top).toBeGreaterThan(without.top + 40);
  await page.clock.runFor(60_000);
  await expect(banner).toBeVisible();
  await press(banner.getByRole("button", { name: "Close" }));
  await expect(banner).toHaveCount(0);
  expect(await box(form)).toEqual(without);
  await expect(save).toBeFocused();
});

// The other side of the states test, which finds no motion with reduced motion.
test("toast slides in unless the visitor asked for less motion", async ({ page }) => {
  for (const [reducedMotion, count] of [
    ["no-preference", 1],
    ["reduce", 0],
  ] as const) {
    await page.emulateMedia({ reducedMotion });
    await openTerm(page, "toast");
    const moving = page.frames()[1].evaluate(() => {
      document.querySelector<HTMLButtonElement>(".save")!.click();
      return document.getAnimations().length;
    });
    expect(await moving).toBe(count);
  }
});

works("combobox", "typing shortens the list, and only a country from it is accepted", async (parts) => {
  const { example, press, hasTouch, keyboard } = parts;
  const input = example.getByRole("combobox", { name: "Country (combobox)" });
  const select = example.getByLabel("Country (plain select)");
  const options = example.getByRole("option");
  const inList = example.getByRole("listbox").getByRole("option");
  const marked = example.getByRole("listbox").getByRole("option", { selected: true });
  const pick = async (name: string) => {
    if (keyboard) {
      for (let presses = 0; (await marked.allInnerTexts())[0] !== name && presses < 10; presses++) await input.press("ArrowDown");
      await expect(input).toHaveAttribute("aria-activedescendant", (await marked.getAttribute("id"))!);
      await input.press("Enter");
    } else if (hasTouch) await inList.filter({ hasText: name }).tap();
    else await inList.filter({ hasText: name }).click();
  };

  // Both fields offer the same countries. The select has one more line, a prompt.
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await press(example.getByRole("button", { name: "Show countries", includeHidden: true }));
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-expanded", "true");
  expect(await inList.count()).toBe((await select.locator("option").count()) - 1);
  await input.press("Escape");
  await expect(options.first()).toBeHidden();

  await input.pressSequentially("ger");
  await expect(inList).toHaveText(["Germany", "Algeria", "Niger", "Nigeria"]);
  await pick("Algeria");
  await expect(input).toHaveValue("Algeria");
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-expanded", "false");

  // Accents, capitals and the kind of apostrophe do not matter.
  for (const typed of ["COTE", "cote d'ivoire", "cote d’ivoire"]) {
    await input.fill(typed);
    await expect(inList).toHaveText(["Côte d’Ivoire"]);
  }
  // Anything that is not a country goes back to the last choice.
  await input.fill("nowhere");
  await expect(example.getByText("No country matches")).toBeVisible();
  await input.press("Tab");
  await expect(input).toHaveValue("Algeria");
  // A whole name counts without picking it.
  await input.fill("germany");
  await input.press("Tab");
  await expect(input).toHaveValue("Germany");

  // Finding the same country in the select.
  await select.selectOption("Germany");
  await expect(select).toHaveValue("Germany");
});

test("combobox has the keys of the W3C pattern", async ({ page }) => {
  await openTerm(page, "combobox");
  const example = page.frameLocator("iframe");
  const input = example.getByRole("combobox", { name: "Country (combobox)" });
  const marked = example.getByRole("listbox").getByRole("option", { selected: true });

  await input.press("Alt+ArrowDown");
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(marked).toHaveCount(0);
  await input.press("Alt+ArrowUp");
  await expect(input).toHaveAttribute("aria-expanded", "false");

  await input.press("ArrowUp");
  await expect(marked).toHaveText("Zimbabwe");
  await expect(marked).toBeInViewport();
  await input.press("ArrowDown");
  await expect(marked).toHaveText("Afghanistan");
  await input.press("End");
  await expect(marked).toHaveCount(0);
  await expect(input).not.toHaveAttribute("aria-activedescendant");

  // With no match there is nothing to mark or to pick.
  for (const move of ["ArrowDown", "ArrowUp", "Home", "End"]) {
    for (const pick of ["Enter", "Tab"]) {
      await input.fill("xyz");
      await input.press(move);
      await expect(input).not.toHaveAttribute("aria-activedescendant");
      await input.press(pick);
      await expect(input).toHaveValue(pick === "Enter" ? "xyz" : "");
    }
  }

  await input.pressSequentially("peru");
  await input.press("Escape");
  await expect(input).toHaveValue("peru");
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await input.press("Escape");
  await expect(input).toHaveValue("");
});

works("segmented-control", "one part is always on, and the same photos change layout at once", async (parts) => {
  const { example, choose } = parts;
  const names = example.locator(".name");
  const all = await names.allTextContents();
  expect(all).toHaveLength(6);
  const layouts = {
    // One under the other
    List: (left: number[], top: number[]) => new Set(left).size === 1 && new Set(top).size === 6,
    // Two rows of three
    Grid: (left: number[], top: number[]) => new Set(left).size === 3 && new Set(top).size === 2,
    // Each in its own place
    Map: (left: number[], top: number[]) => new Set(left).size === 6 && new Set(top).size === 6,
  };
  const look = async (name: keyof typeof layouts) => {
    await expect(example.getByRole("radio", { checked: true })).toHaveAccessibleName(name);
    const boxes = await Promise.all((await example.locator("img").all()).map(box));
    const places = [boxes.map(({ left }) => Math.round(left)), boxes.map(({ top }) => Math.round(top))] as const;
    expect(layouts[name](...places), `${name}: ${places.join(" | ")}`).toBe(true);
    expect(await names.allTextContents()).toEqual(all);
  };
  await look("Grid");
  for (const name of ["List", "Map", "Grid"] as const) {
    await choose(name);
    await look(name);
  }
  await example.getByRole("radio", { name: "Grid" }).press("ArrowLeft");
  await look("List");
});

works("popover", "a click opens a box with a control in it, and a click elsewhere closes it", async (parts) => {
  const { page, example, press, hasTouch, keyboard } = parts;
  const writer = example.getByRole("button", { name: "Ana Ruiz" });
  const popover = example.getByRole("dialog", { name: "Ana Ruiz" });
  const point = (locator: Locator) => (hasTouch ? locator.tap() : locator.click());

  await expect(popover).toBeHidden();
  await press(writer);
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("img")).toBeVisible();
  // It opens beside the name, or right under it, and does not cover it.
  await expect(async () => {
    const [name, card] = [await box(writer), await box(popover)];
    const gap = Math.max(card.left - name.right, card.top - name.bottom);
    expect(gap).toBeGreaterThan(0);
    expect(gap).toBeLessThan(20);
  }).toPass({ timeout: 2000 });

  const follow = popover.getByRole("button");
  await expect(follow).toBeFocused();
  await press(follow);
  await expect(follow).toHaveText("Following");
  await expect(popover).toBeVisible();

  if (keyboard) {
    await page.keyboard.press("Escape");
    await expect(popover).toBeHidden();
    await expect(writer).toBeFocused();
    return;
  }
  await point(example.getByRole("heading", { name: "Comments" }));
  await expect(popover).toBeHidden();
  await press(writer);
  await expect(popover).toBeVisible();
  await press(writer);
  await expect(popover).toBeHidden();
  // The page around the example is elsewhere too.
  await press(writer);
  await expect(popover).toBeVisible();
  await point(page.locator(".meaning"));
  await expect(popover).toBeHidden();
});

works("popover", "the tooltip opens without a click and holds only text", async (parts) => {
  const { page, example, hasTouch, keyboard } = parts;
  const icon = example.getByRole("button", { name: "Who can see this?" });
  const tooltip = example.getByRole("tooltip");
  await expect(tooltip).toBeHidden();
  if (keyboard) {
    await example.getByRole("button", { name: "Ana Ruiz" }).focus();
    await page.keyboard.press("Tab");
  } else if (hasTouch) await icon.tap();
  else await icon.hover();
  await expect(tooltip).toHaveText("Only your team sees this.");
  await expect(icon).toHaveAccessibleDescription("Only your team sees this.");
  await expect(tooltip.locator("a, button, input")).toHaveCount(0);

  if (keyboard) {
    await page.keyboard.press("Escape");
    await expect(icon).toBeFocused();
  } else if (hasTouch) await example.getByText("The new checkout").tap();
  else {
    // The pointer can move onto the tooltip without losing it.
    const { left, top, height } = await box(tooltip);
    await page.mouse.move(left + 10, top + height / 2, { steps: 10 });
    await expect(tooltip).toBeVisible();
    await example.getByText("The new checkout").hover();
  }
  await expect(tooltip).toBeHidden();
});

test("popover: the tooltip stays while the keyboard is on its icon, even if the mouse passes over", async ({ page }) => {
  await openTerm(page, "popover");
  const example = page.frameLocator("iframe");
  const icon = example.getByRole("button", { name: "Who can see this?" });
  const tooltip = example.getByRole("tooltip");
  await icon.focus();
  await icon.hover();
  await example.getByText("The new checkout").hover();
  await expect(icon).toBeFocused();
  await expect(tooltip).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await expect(tooltip).toBeHidden();
});

test("popover leaves the help icon free, so the card and the tooltip can be compared", async ({ page }) => {
  await openTerm(page, "popover");
  const example = page.frameLocator("iframe");
  const card = example.getByRole("dialog", { name: "Ana Ruiz" });
  const icon = example.getByRole("button", { name: "Who can see this?" });
  const tooltip = example.getByRole("tooltip");
  const apart = (one: Box, other: Box) =>
    one.right <= other.left || other.right <= one.left || one.bottom <= other.top || other.bottom <= one.top;

  await example.getByRole("button", { name: "Ana Ruiz" }).click();
  await expect(card.getByRole("button")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(icon).toBeFocused();
  await expect(card).toBeVisible();
  await expect(tooltip).toBeVisible();
  for (const width of [320, 390, 480, 620, 800, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(async () => {
      const [cardBox, iconBox, tooltipBox] = await Promise.all([card, icon, tooltip].map(box));
      expect(apart(cardBox, iconBox), "the card and the icon").toBe(true);
      expect(apart(cardBox, tooltipBox), "the card and the tooltip").toBe(true);
      expect(apart(iconBox, tooltipBox), "the icon and the tooltip").toBe(true);
    }, `at ${width}`).toPass({ timeout: 2000 });
  }
});

test("popover: the tooltip fits its frame in a wide font too", async ({ page }) => {
  await openTerm(page, "popover");
  const example = page.frameLocator("iframe");
  const tooltip = example.locator("#tip"); // By id, because it is still hidden.
  // Both are wide, and most computers have one of them.
  await tooltip.evaluate((element) => (element.style.fontFamily = "Verdana, 'DejaVu Sans'"));
  await example.getByRole("button", { name: "Who can see this?" }).focus();
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(async () => {
      const [frame, tip] = [await box(page.locator("iframe")), await box(tooltip)];
      expect(tip.top).toBeGreaterThanOrEqual(frame.top);
      expect(tip.left).toBeGreaterThanOrEqual(frame.left);
      expect(tip.right).toBeLessThanOrEqual(frame.right);
    }, `at ${width}`).toPass({ timeout: 2000 });
  }
});

works("progressive-disclosure", "14 fields before; after, 4 and the rest on request", async (parts) => {
  const { example, press, choose, hasTouch, keyboard } = parts;
  const fields = example.getByRole("textbox");
  const notes = example.getByRole("button", { name: "Add delivery notes" });
  const gift = example.getByRole("checkbox", { name: "This is a gift" });
  const tick = () => (keyboard ? gift.press("Space") : hasTouch ? gift.tap() : gift.click());

  await expect(fields).toHaveCount(4);
  await choose("Before");
  await expect(fields).toHaveCount(14);
  await expect(notes).toBeHidden();
  await expect(gift).toBeHidden();
  await choose("After");
  await expect(fields).toHaveCount(4);

  await expect(notes).toHaveAttribute("aria-expanded", "false");
  await press(notes);
  await expect(notes).toHaveAttribute("aria-expanded", "true");
  await expect(fields).toHaveCount(8);
  await expect(example.getByLabel("Card message")).toBeHidden();
  await tick();
  await expect(gift).toHaveAttribute("aria-expanded", "true");
  await expect(fields).toHaveCount(14);
  await expect(example.getByLabel("Card message")).toBeVisible();
  await tick();
  await press(notes);
  await expect(fields).toHaveCount(4);
});

works("step-indicator", "finished steps get a check mark and the current one stands out", async (parts) => {
  const { example, press, hasTouch } = parts;
  const steps = ["Cart", "Address", "Payment", "Review"];
  const next = example.locator(".next");
  const back = example.getByRole("button", { name: "Back" });
  const marks = example.getByRole("listitem");
  const where = example.getByRole("status");

  const look = async (current: number) => {
    for (const [index, name] of steps.entries()) {
      const mark = marks.nth(index);
      await expect(mark).toContainText(name);
      await expect(mark.locator("svg")).toBeVisible({ visible: index < current });
      if (index === current) await expect(mark).toHaveAttribute("aria-current", "step");
      else await expect(mark).not.toHaveAttribute("aria-current");
    }
    await expect(where).toHaveText(current < 4 ? `${current + 1} of 4: ${steps[current]}` : "All 4 steps done");
  };
  const edge = (index: number) => style(marks.nth(index).locator(".mark"), "border-top-width");

  await look(1);
  expect(parseFloat(await edge(1))).toBeGreaterThan(parseFloat(await edge(2)));
  // On a phone the names give way to one line.
  const isLine = async (locator: Locator) => (await box(locator)).width > 1;
  expect(await isLine(where)).toBe(hasTouch);
  expect(await isLine(marks.nth(1).locator(".name"))).toBe(!hasTouch);

  await press(next);
  await look(2);
  await press(back);
  await look(1);
  await press(back);
  await look(0);
  await expect(back).toBeHidden();
  await expect(next).toBeFocused();
  for (const step of [1, 2, 3, 4]) {
    await press(next);
    await look(step);
  }
  const restart = example.getByRole("button", { name: "Restart" });
  await expect(next).toBeHidden();
  await expect(restart).toBeFocused();
  await press(restart);
  await look(0);
  await expect(next).toBeFocused();
});

test("step-indicator stays on the first step after a double click on Back", async ({ page }) => {
  await openTerm(page, "step-indicator");
  const example = page.frameLocator("iframe");
  await example.getByRole("button", { name: "Back" }).dblclick();
  await expect(example.getByRole("status")).toHaveText("1 of 4: Cart");
  // Pressed in the same place, Back must not have turned into another button.
  await expect(example.getByRole("button", { name: "Next" })).toBeVisible();
});

test("step-indicator stays finished after a double click on Place order", async ({ page }) => {
  await openTerm(page, "step-indicator");
  const example = page.frameLocator("iframe");
  const next = example.locator(".next");
  await next.click();
  await next.click();
  await expect(next).toHaveText("Place order");
  // At both ends, because the button that takes over is on the left.
  const { width, height } = await box(next);
  for (const x of [3, width - 3]) {
    await next.dblclick({ position: { x, y: height / 2 } });
    await expect(example.getByRole("status")).toHaveText("All 4 steps done");
    await example.getByRole("button", { name: "Restart" }).click();
    for (let step = 0; step < 3; step++) await next.click();
  }
});

test("step-indicator's buttons stay in place through every step", async ({ page }) => {
  await openTerm(page, "step-indicator");
  const example = page.frameLocator("iframe");
  const next = example.locator(".next");
  const back = example.locator(".back");
  const places = async () => [(await box(next)).top, (await box(back)).top, (await box(back)).left];
  // The site's own font, and a wide one like those of other computers.
  for (const font of ["", "Verdana, 'DejaVu Sans'"]) {
    await page.frames()[1].evaluate((name) => document.documentElement.style.setProperty("--font-body", name), font);
    for (const width of [320, 340, 360, 375, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(example.getByRole("status")).toHaveText("2 of 4: Address");
      await back.click();
      await expect(example.getByRole("status")).toHaveText("1 of 4: Cart");
      const first = await places();
      for (const step of ["2 of 4: Address", "3 of 4: Payment", "4 of 4: Review", "All 4 steps done"]) {
        await next.click();
        await expect(example.getByRole("status")).toHaveText(step);
        expect(await places(), `${step} at ${width} in ${font || "the site's font"}`).toEqual(first);
      }
      await back.click(); // Restart
      await next.click();
    }
  }
});

test("step-indicator keeps the words of each button on one line", async ({ page }) => {
  await openTerm(page, "step-indicator");
  const next = page.frameLocator("iframe").locator(".next");
  await next.click();
  await next.click();
  await expect(next).toHaveText("Place order");
  for (const width of [320, 360, 361, 386, 387, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(async () => (await box(next)).height, `at ${width}`).toBe(44);
  }
});

works("visual-hierarchy", "each part changes only its own thing, and together they put the price first", async (parts) => {
  const { example, press, choose, hasTouch, keyboard } = parts;
  const lines = example.locator(".card :is(h1, p, li)");
  // What the eye compares, for every line of the page.
  const look = async () => {
    const all = await lines.evaluateAll((elements) =>
      elements.map((element, index) => {
        const { fontSize, fontWeight, color, backgroundColor } = getComputedStyle(element);
        const next = elements[index + 1]?.getBoundingClientRect().top;
        const space = next === undefined ? 0 : Math.round(next - element.getBoundingClientRect().bottom);
        return { size: parseFloat(fontSize), weight: Number(fontWeight), color: `${color} on ${backgroundColor}`, space };
      }),
    );
    all[all.length - 1].space = all[0].space; // Nothing comes after the last line.
    return {
      Size: all.map(({ size }) => size),
      Weight: all.map(({ weight }) => weight),
      Color: all.map(({ color }) => color),
      Space: all.map(({ space }) => space),
    };
  };
  const differ = (values: unknown[]) => new Set(values).size > 1;
  const changed = async () => Object.entries(await look()).filter(([, values]) => differ(values)).map(([part]) => part);
  const parts4 = ["Size", "Weight", "Color", "Space"];
  const toggle = (name: string) => {
    const part = example.getByRole("checkbox", { name });
    return keyboard ? part.press("Space") : hasTouch ? part.tap() : press(part);
  };

  expect(await changed()).toEqual(parts4);
  const after = await look();
  const price = (await lines.allInnerTexts()).indexOf("$12");
  expect(after.Size[price]).toBe(Math.max(...after.Size));
  expect(after.Weight[price]).toBe(Math.max(...after.Weight));
  const filled = await lines.evaluateAll((elements) =>
    elements.filter((element) => getComputedStyle(element).backgroundColor !== "rgba(0, 0, 0, 0)").map((element) => element.textContent),
  );
  expect(filled).toEqual(["Buy"]);

  await choose("Before");
  expect(await changed()).toEqual([]);
  for (const part of parts4) {
    await toggle(part);
    expect(await changed()).toEqual([part]);
    await toggle(part);
  }
  await expect(example.getByRole("radio", { name: "Before" })).toBeChecked();
  for (const part of parts4) await toggle(part);
  await expect(example.getByRole("radio", { name: "After" })).toBeChecked();
  expect(await look()).toEqual(after);
});

// Nothing shows on the first form's controls, whatever the way. On the second
// form's, only the one in use has an outline.
for (const way of ["the Tab key", "the button that presses Tab", "mouse or touch"]) {
  for (const forcedColors of ["none", "active"] as const) {
    test(`focus-indicator shows only in the second form, by ${way}, with forced colors ${forcedColors}`, async ({ page, hasTouch }) => {
      await page.emulateMedia({ forcedColors });
      await openTerm(page, "focus-indicator");
      const example = page.frameLocator("iframe");
      const controls = example.locator(".forms :is(select, button)");
      const point = (locator: Locator) => (hasTouch ? locator.tap() : locator.click());
      const look = () =>
        controls.evaluateAll((elements) =>
          elements.map((element) => {
            const { outlineStyle, outlineWidth, borderColor, boxShadow } = getComputedStyle(element);
            return outlineStyle === "none" ? `${borderColor} ${boxShadow}` : `outline ${outlineWidth}`;
          }),
        );
      const plain = await look();
      expect(plain).toHaveLength(6);
      if (way === "the Tab key") await page.getByRole("link", { name: "Practice" }).focus();

      for (let index = 0; index < 6; index++) {
        const control = controls.nth(index);
        if (way === "the Tab key") await page.keyboard.press("Tab");
        else if (way === "mouse or touch") {
          await point(control);
          // Closes the list of choices that a select opens.
          if (index % 3 !== 2) await page.keyboard.press("Escape");
          await page.mouse.move(0, 0);
        } else await point(example.getByRole("button", { name: "Press Tab for me" }));
        await expect(control).toBeFocused();
        await expect(example.getByText("Keyboard is on")).toContainText(index < 3 ? "first form" : "second form");
        await expect.poll(look).toEqual(plain.map((value, place) => (place === index && index >= 3 ? "outline 3px" : value)));
      }
    });
  }
}

test("focus-indicator says where the keyboard is, all the way through and after it leaves", async ({ page }) => {
  await openTerm(page, "focus-indicator");
  const example = page.frameLocator("iframe");
  const where = example.getByText("Keyboard is on").locator("b");
  const tab = example.getByRole("button", { name: "Press Tab for me" });
  const stops = ["Day, first form", "Time, first form", "Book, first form"];
  stops.push(...stops.map((stop) => stop.replace("first", "second")), "Press Tab for me");

  await expect(where).toHaveText("nothing yet");
  await page.getByRole("link", { name: "Practice" }).focus();
  for (const stop of stops) {
    await page.keyboard.press("Tab");
    await expect(where).toHaveText(stop);
  }
  // Out of the example, and back in.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Copy prompt" })).toBeFocused();
  await expect(where).toHaveText("nothing yet");
  await page.keyboard.press("Shift+Tab");
  await expect(where).toHaveText("Press Tab for me");

  // The button still shows the walk, from its own place and again and again.
  await tab.press("Enter");
  await expect(where).toHaveText(stops[0]);
  for (const stop of [...stops.slice(1, 6), stops[0]]) {
    await tab.click();
    await expect(where).toHaveText(stop);
  }
  // A click on nothing takes the keyboard away from the form.
  await example.getByText("Keyboard is on").click();
  await expect(where).toHaveText("nothing yet");
});

// Contrast themes replace every background, border and shadow. Focus indicator is
// checked above, and Skeleton in pages.spec.ts.
test("the other examples still make their point with forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  const example = page.frameLocator("iframe");
  const button = (name: string) => example.getByRole("button", { name });
  const background = (locator: Locator) => style(locator, "background-color");
  const hasEdge = async (locator: Locator) => {
    expect(await style(locator, "border-top-style")).toBe("solid");
    const edge = await style(locator, "border-top-color");
    expect(edge).not.toBe(await background(example.locator(".card")));
  };

  await openTerm(page, "empty-state");
  await hasEdge(button("Add your first task"));

  await openTerm(page, "toast");
  await button("Save").click();
  await hasEdge(example.locator(".toasts .message"));
  await example.getByRole("radio", { name: "Banner" }).press("Space");
  await button("Save").click();
  await hasEdge(example.locator(".banners .message"));

  await openTerm(page, "combobox");
  const input = example.getByRole("combobox", { name: "Country (combobox)" });
  await input.pressSequentially("ger");
  await hasEdge(example.locator(".popup"));
  await input.press("ArrowDown");
  const options = example.getByRole("listbox").getByRole("option");
  expect(await background(options.nth(0))).not.toBe(await background(options.nth(1)));

  await openTerm(page, "segmented-control");
  const labels = example.locator("label");
  expect(await background(labels.filter({ hasText: "Grid" }))).not.toBe(await background(labels.filter({ hasText: "List" })));

  await openTerm(page, "popover");
  await button("Ana Ruiz").click();
  await hasEdge(example.getByRole("dialog"));
  await button("Who can see this?").focus();
  await hasEdge(example.getByRole("tooltip"));

  await openTerm(page, "progressive-disclosure");
  await hasEdge(example.getByLabel("City"));

  await openTerm(page, "step-indicator");
  const marks = example.locator(".mark");
  await expect(marks.nth(0).locator("svg")).toBeVisible();
  expect(await style(marks.nth(1), "border-top-width")).toBe("4px");
  expect(await style(marks.nth(2), "border-top-width")).toBe("1px");

  await openTerm(page, "visual-hierarchy");
  expect(await background(example.getByText("Buy"))).not.toBe(await background(example.getByText("Watch a demo")));
});
