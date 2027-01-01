"use strict";

const before = document.querySelector("[value=before]");
const more = document.querySelector(".more");
const notes = document.querySelector("#notes");
const gift = document.querySelector("#gift");
const giftFields = document.querySelector("#gift-fields");

function render() {
  const all = before.checked;
  more.hidden = all;
  gift.parentElement.hidden = all;
  gift.setAttribute("aria-expanded", String(gift.checked));
  notes.hidden = !all && more.getAttribute("aria-expanded") === "false";
  giftFields.hidden = !all && !gift.checked;
}

more.addEventListener("click", () => {
  more.setAttribute("aria-expanded", String(more.getAttribute("aria-expanded") === "false"));
  render();
});
document.addEventListener("change", render);
render();
