"use strict";

const STEPS = ["Cart", "Address", "Payment", "Review"];

const where = document.querySelector(".where");
const marks = document.querySelectorAll("li");
const pages = document.querySelectorAll(".page");
const back = document.querySelector(".back");
const next = document.querySelector(".next");

let current = 1; // Starts on the second step, so that all three looks can be seen.

function show(step) {
  current = step;
  const finished = current === STEPS.length;
  where.textContent = finished ? "All 4 steps done" : `${current + 1} of 4: ${STEPS[current]}`;
  marks.forEach((mark, index) => {
    mark.classList.toggle("done", index < current);
    mark.lastElementChild.textContent = index < current ? " (done)" : "";
    if (index === current) mark.setAttribute("aria-current", "step");
    else mark.removeAttribute("aria-current");
  });
  pages.forEach((page, index) => (page.hidden = index !== current));
  next.textContent = current === STEPS.length - 1 ? "Place order" : "Next";
  back.textContent = finished ? "Restart" : "Back";
  // The place of a hidden button stays empty, so that the second click of a
  // double click does not land on the other one.
  back.style.visibility = current === 0 ? "hidden" : "";
  next.style.visibility = finished ? "hidden" : "";
  // The keyboard must not be left on a button that disappears.
  if (current === 0) next.focus();
  if (finished) back.focus();
}

back.addEventListener("click", () => show(current === STEPS.length ? 0 : current - 1));
next.addEventListener("click", () => show(current + 1));
show(current);
