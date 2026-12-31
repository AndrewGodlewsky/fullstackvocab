"use strict";

const WAIT = 2000; // Milliseconds. Long enough to look at the shapes.

const main = document.querySelector("main");
const status = document.querySelector("[role=status]");
let timer;

function load() {
  clearTimeout(timer);
  main.dataset.showing = document.querySelector("input:checked").value;
  status.textContent = "Loading the list";
  timer = setTimeout(() => {
    main.dataset.showing = "list";
    status.textContent = "The list has loaded";
  }, WAIT);
}

document.querySelector("button").addEventListener("click", load);
document.querySelector("fieldset").addEventListener("change", load);
