// The states of each example that the tests must look at, besides how it opens:
// what its word is about, what it is compared with, and its tallest state.

import { expect, type FrameLocator } from "@playwright/test";

export type Reach = (example: FrameLocator) => Promise<unknown>;

const button = (example: FrameLocator, name: string) => example.getByRole("button", { name });
const choose = (example: FrameLocator, name: string) => example.getByRole("radio", { name }).press("Space");

async function pressTimes(example: FrameLocator, name: string, times: number) {
  for (let time = 0; time < times; time++) await button(example, name).click();
}

async function only(example: FrameLocator, part: string) {
  await choose(example, "Before");
  await example.getByRole("checkbox", { name: part }).check();
}

// What has to be done to reach each state.
export const STATES: Record<string, Record<string, Reach>> = {
  skeleton: {
    "the skeleton": (example) => button(example, "Load again").click(),
    "the spinner": (example) => choose(example, "Spinner"),
  },
  "empty-state": {
    before: (example) => choose(example, "Before"),
    "all tasks": async (example) => {
      await button(example, "Add your first task").click();
      await pressTimes(example, "Add another task", 2);
    },
  },
  toast: {
    "three toasts": (example) => pressTimes(example, "Save", 3),
    "a banner": async (example) => {
      await choose(example, "Banner");
      await button(example, "Save").click();
    },
  },
  combobox: {
    "a short list": async (example) => {
      await example.getByRole("combobox", { name: "combobox" }).pressSequentially("ger");
      await example.getByRole("combobox", { name: "combobox" }).press("ArrowDown");
    },
    "the whole list": (example) => example.getByRole("combobox", { name: "combobox" }).press("ArrowDown"),
    "no match": (example) => example.getByRole("combobox", { name: "combobox" }).pressSequentially("xyz"),
  },
  "segmented-control": {
    "the list": (example) => choose(example, "List"),
    "the map": (example) => choose(example, "Map"),
  },
  popover: {
    "the popover": (example) => button(example, "Ana Ruiz").click(),
    "the tooltip": (example) => button(example, "Who can see this?").focus(),
    "the popover and the tooltip": async (example) => {
      await button(example, "Ana Ruiz").click();
      await expect(button(example, "Follow")).toBeFocused();
      await button(example, "Who can see this?").focus();
      await expect(example.getByRole("tooltip")).toBeVisible();
    },
  },
  "progressive-disclosure": {
    before: (example) => choose(example, "Before"),
    "everything revealed": async (example) => {
      await button(example, "Add delivery notes").click();
      await example.getByRole("checkbox", { name: "This is a gift" }).check();
    },
  },
  "step-indicator": {
    "the first step": (example) => button(example, "Back").click(),
    "the last step": (example) => pressTimes(example, "Next", 2),
    "all done": async (example) => {
      await pressTimes(example, "Next", 2);
      await button(example, "Place order").click();
    },
  },
  "visual-hierarchy": {
    before: (example) => choose(example, "Before"),
    "only size": (example) => only(example, "Size"),
    "only weight": (example) => only(example, "Weight"),
    "only color": (example) => only(example, "Color"),
    "only space": (example) => only(example, "Space"),
  },
  "focus-indicator": {
    "the first form": (example) => pressTimes(example, "Press Tab for me", 2),
    "the second form": (example) => pressTimes(example, "Press Tab for me", 5),
    "the button that presses Tab": (example) => button(example, "Press Tab for me").focus(),
  },
};
