"use strict";

// "Before" is every part off and "After" is every part on.

const before = document.querySelector("[value=before]");
const after = document.querySelector("[value=after]");
const parts = [...document.querySelectorAll("[type=checkbox]")];

document.querySelector(".switch").addEventListener("change", () => {
  for (const part of parts) part.checked = after.checked;
});

document.querySelector(".parts").addEventListener("change", () => {
  before.checked = parts.every((part) => !part.checked);
  after.checked = parts.every((part) => part.checked);
});
