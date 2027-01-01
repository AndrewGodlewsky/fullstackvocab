"use strict";

// An editable combobox with a list, as described by the W3C:
// w3.org/WAI/ARIA/apg/patterns/combobox. The keyboard stays in the text box; the
// arrow keys only move a mark in the list, which aria-activedescendant names.
// COUNTRIES comes from countries.js.

const input = document.querySelector("[role=combobox]");
const toggle = document.querySelector(".combobox button");
const popup = document.querySelector(".popup");
const count = popup.querySelector("p");
const list = popup.querySelector("ul");

let chosen = "";
let marked = -1; // The place of the marked option, or -1 for none.

for (const name of COUNTRIES) document.querySelector("select").add(new Option(name));

// Lowercase, without accents and with straight apostrophes, so that
// "cote d'ivoire" finds Côte d’Ivoire.
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[‘’]/g, "'").toLowerCase();

function mark(place) {
  list.children[marked]?.setAttribute("aria-selected", "false");
  marked = place;
  const option = list.children[marked];
  option?.setAttribute("aria-selected", "true");
  option?.scrollIntoView({ block: "nearest" });
  if (option) input.setAttribute("aria-activedescendant", option.id);
  else input.removeAttribute("aria-activedescendant");
}

function setOpen(open) {
  popup.hidden = !open;
  for (const element of [input, toggle]) element.setAttribute("aria-expanded", String(open));
  mark(-1);
}

function newOption(name, typed, index) {
  const option = document.createElement("li");
  option.id = `option-${index}`;
  option.setAttribute("role", "option");
  option.setAttribute("aria-selected", "false");
  // The matching letters are bold, to show why the option is there.
  const start = plain(name).indexOf(typed);
  const match = document.createElement("b");
  match.textContent = name.slice(start, start + typed.length);
  const text = document.createElement("span");
  text.append(name.slice(0, start), match, name.slice(start + typed.length));
  option.append(text);
  option.addEventListener("click", () => choose(name));
  return option;
}

function show(text) {
  const typed = plain(text.trim());
  const starts = (name) => plain(name).startsWith(typed);
  const matches = COUNTRIES.filter((name) => plain(name).includes(typed));
  matches.sort((a, b) => starts(b) - starts(a)); // Names that start with it come first.
  list.replaceChildren(...matches.map((name, index) => newOption(name, typed, index)));
  list.hidden = matches.length === 0;
  list.scrollTop = 0;
  if (matches.length === 0) count.textContent = "No country matches";
  else if (typed) count.textContent = `${matches.length} of ${COUNTRIES.length} countries`;
  else count.textContent = `${COUNTRIES.length} countries: type to filter`;
  setOpen(true);
}

// After a choice, opening the list again shows every country.
const showForInput = () => show(input.value === chosen ? "" : input.value);

function choose(name) {
  chosen = name;
  input.value = name;
  setOpen(false);
}

input.addEventListener("input", () => show(input.value));
input.addEventListener("click", showForInput);

toggle.addEventListener("click", () => {
  if (popup.hidden) showForInput();
  else setOpen(false);
  input.focus();
});

// A press on the button or the list leaves the keyboard in the text box.
for (const element of [toggle, popup]) element.addEventListener("mousedown", (event) => event.preventDefault());

input.addEventListener("keydown", (event) => {
  const { key, altKey } = event;
  if (key === "ArrowDown" || key === "ArrowUp") {
    event.preventDefault();
    if (altKey) {
      if (key === "ArrowUp") setOpen(false);
      else if (popup.hidden) showForInput();
      return;
    }
    if (popup.hidden) showForInput();
    const last = list.children.length - 1;
    if (last < 0) return; // No country matches, so there is nothing to mark.
    if (key === "ArrowDown") mark(marked === last ? 0 : marked + 1);
    else mark(marked <= 0 ? last : marked - 1);
  } else if (key === "Enter" || key === "Tab") {
    if (marked >= 0) choose(list.children[marked].textContent);
  } else if (key === "Escape") {
    if (popup.hidden) input.value = "";
    else setOpen(false);
  } else if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) {
    mark(-1);
  }
});

// Only a country from the list is accepted; anything else goes back to the last choice.
input.addEventListener("blur", () => {
  const typed = plain(input.value.trim());
  choose(typed ? (COUNTRIES.find((name) => plain(name) === typed) ?? chosen) : "");
});
