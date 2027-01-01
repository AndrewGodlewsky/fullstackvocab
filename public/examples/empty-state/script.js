"use strict";

const TASKS = ["Water the plants", "Call the dentist", "Buy stamps"];

const card = document.querySelector(".card");
const help = document.querySelector(".help");
const list = document.querySelector("ul");
const add = document.querySelector(".add");
const status = document.querySelector("[role=status]");

function render() {
  const before = document.querySelector("[value=before]").checked;
  const isEmpty = list.children.length === 0;
  card.classList.toggle("empty", isEmpty);
  help.hidden = !isEmpty || before;
  add.hidden = before || list.children.length === TASKS.length;
  add.textContent = isEmpty ? "Add your first task" : "Add another task";
}

// When a button disappears, the keyboard moves to the next useful one.
const focusNext = () => (add.hidden ? list.querySelector("li:last-child button") : add).focus();

function addTask() {
  const shown = [...list.children].map((item) => item.firstChild.textContent);
  const name = TASKS.find((task) => !shown.includes(task));
  const item = document.createElement("li");
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "quiet";
  remove.textContent = "Delete";
  remove.setAttribute("aria-label", `Delete: ${name}`);
  remove.addEventListener("click", () => {
    item.remove();
    render();
    focusNext();
    status.textContent = `Deleted: ${name}`;
  });
  item.append(name, remove);
  list.append(item);
  render();
  focusNext();
  status.textContent = `Added: ${name}`;
}

add.addEventListener("click", addTask);
document.querySelector("fieldset").addEventListener("change", () => {
  list.replaceChildren();
  status.textContent = "";
  render();
});
render();
