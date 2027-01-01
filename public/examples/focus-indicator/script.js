"use strict";

const controls = [...document.querySelectorAll(".forms :is(select, button)")];
const where = document.querySelector("b");
const tab = document.querySelector(".keyboard button");

// Says where the keyboard is, because the first form does not show it.
document.addEventListener("focusin", ({ target }) => {
  const name = target.labels[0]?.textContent ?? target.textContent;
  const form = target.closest(".without") ? "first form" : "second form";
  where.textContent = target === tab ? name : `${name}, ${form}`;
});
// Comes before the next focusin, or alone when the keyboard leaves this example.
document.addEventListener("focusout", () => (where.textContent = "nothing yet"));

// For people without a Tab key. The button itself does not take the focus when
// pressed, so the outline stays where it is until the next control has it.
tab.addEventListener("mousedown", (event) => event.preventDefault());
tab.addEventListener("click", () => {
  controls[(controls.indexOf(document.activeElement) + 1) % controls.length].focus();
});
