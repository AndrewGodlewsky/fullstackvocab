"use strict";

// The browser opens and closes the popover itself, through popovertarget in the
// page: on a click, a click elsewhere or Escape. This puts it in place and moves
// the keyboard into it; the browser moves the keyboard back when it closes.

const GAP = 8; // Pixels between a box and its button, or the edge.

const writer = document.querySelector(".writer");
const profile = document.querySelector("#profile");
const follow = document.querySelector(".follow");
const help = document.querySelector(".help");
const icon = help.querySelector("button");
const tip = document.querySelector("#tip");

// In line with its button, or as far to the left as it needs to fit.
function place(box, button, top) {
  const space = document.documentElement.clientWidth - GAP - box.offsetWidth;
  box.style.left = `${Math.max(GAP, Math.min(button.getBoundingClientRect().left, space))}px`;
  box.style.top = `${top}px`;
}

// The card opens below the name and the tooltip above its icon, so that neither
// covers the other or the two buttons.
const placeBoth = () => {
  place(profile, writer, writer.getBoundingClientRect().bottom + GAP);
  place(tip, icon, icon.getBoundingClientRect().top - GAP - tip.offsetHeight);
};

// The box has a size only once it is open, just before it is drawn.
profile.addEventListener("beforetoggle", (event) => {
  if (event.newState !== "open") return;
  requestAnimationFrame(() => {
    placeBoth();
    follow.focus();
  });
});
window.addEventListener("resize", placeBoth);
// A click on the page around this frame counts as a click elsewhere.
window.addEventListener("blur", () => profile.hidePopover());

follow.addEventListener("click", () => {
  follow.textContent = follow.textContent === "Follow" ? "Following" : "Follow";
});

// The tooltip opens on hover or keyboard focus and holds only text. It stays for
// as long as the keyboard is on the icon, wherever the mouse goes.

function showTip() {
  tip.showPopover();
  placeBoth();
}

const hideTip = () => tip.hidePopover();

help.addEventListener("mouseenter", showTip);
help.addEventListener("mouseleave", () => {
  if (document.activeElement !== icon) hideTip();
});
icon.addEventListener("focus", showTip);
icon.addEventListener("blur", hideTip);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideTip();
});
