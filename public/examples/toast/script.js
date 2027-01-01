"use strict";

const STAYS = 5000; // Milliseconds. Long enough to read a few words.
const LEAVES = 250; // As long as the fade in style.css.
const MOST = 3; // More would cover the form.

const toasts = document.querySelector(".toasts");
const banners = document.querySelector(".banners");
const save = document.querySelector(".save");

const newMessage = () => document.querySelector("template").content.cloneNode(true).firstElementChild;

function showToast() {
  const toast = newMessage();
  toasts.append(toast);
  if (toasts.children.length > MOST) toasts.firstElementChild.remove();
  setTimeout(() => toast.classList.add("leaving"), STAYS);
  setTimeout(() => toast.remove(), STAYS + LEAVES);
}

function showBanner() {
  const banner = newMessage();
  const close = document.createElement("button");
  close.type = "button";
  close.className = "quiet";
  close.textContent = "Close";
  close.addEventListener("click", () => {
    banner.remove();
    save.focus();
  });
  banner.append(close);
  banners.replaceChildren(banner);
}

save.addEventListener("click", () => {
  if (document.querySelector("[value=toast]").checked) showToast();
  else showBanner();
});

document.querySelector("fieldset").addEventListener("change", () => {
  toasts.replaceChildren();
  banners.replaceChildren();
});
