// How descriptions are matched to terms. The page around it is in search.spec.ts.

import assert from "node:assert/strict";
import { test } from "node:test";
import { createSearch } from "../src/search.mjs";
import { readTerms } from "../src/terms.mjs";
import { ABOUT_SOMETHING_ELSE, NONSENSE, TAKEN_FOR_ANOTHER, TUNED_ON, WEB_WORDS } from "./descriptions.mjs";

const terms = readTerms();
const search = createSearch(terms);
const ids = (description) => search(description).map(({ id }) => id);
const phrases = Object.entries(terms).flatMap(([id, term]) => term.phrases.map((phrase) => [phrase, id]));

test("every stored phrase finds its own term first", () => {
  assert.ok(phrases.length >= 40);
  for (const [phrase, id] of phrases) assert.equal(ids(phrase)[0], id, phrase);
});

test("the descriptions the search was tuned on find their term in the top 3", () => {
  for (const [description, id] of TUNED_ON) assert.ok(ids(description).includes(id), `${description}: ${ids(description)}`);
});

test("made-up words, signs, and words that say nothing by themselves find nothing", () => {
  for (const description of ["", "  ", "<>", ...NONSENSE]) assert.deepEqual(search(description), [], description);
});

test("never more than 3 results, and no weak ones beside a strong one", () => {
  for (const [description] of [...phrases, ...TUNED_ON, ["page"], ["button"]]) assert.ok(ids(description).length <= 3);
  // Many terms mention a page or a box, but this can only mean one of them.
  assert.deepEqual(ids("select with a search box inside a page"), ["combobox"]);
});

test("typos, word endings, and words written apart or together still match", () => {
  for (const [description, id] of [
    ["dropdwon", "combobox"],
    ["skelton", "skeleton"],
    ["keybord outlin", "focus-indicator"],
    ["popped up and going away", "toast"],
    ["hiding advanced setting", "progressive-disclosure"],
    ["drop down", "combobox"],
    ["DROP-DOWN", "combobox"],
    ["pop-up", "toast"],
    ["cant tell where i am", "focus-indicator"],
    ["can't tell where I am", "focus-indicator"],
  ]) {
    assert.equal(ids(description)[0], id, description);
  }
});

// Two made-up terms, so that each part can be tested alone.
const made = (change) => ({
  right: { name: "Aa", otherNames: { names: ["Bb"] }, phrases: ["cc"], tags: ["dd"], meaning: "Ee.", ...change },
  other: { name: "Ff", otherNames: { names: [] }, phrases: ["gg hh"], tags: ["ii"], meaning: "Jj." },
});

test("the name, other names, phrases, tags and meaning are all searched", () => {
  for (const change of [
    { name: "Zebra" },
    { otherNames: { names: ["Yy", "Zebra"] } },
    { phrases: ["yy", "a zebra"] },
    { tags: ["yy", "zebra"] },
    { meaning: "Looks like a zebra." },
  ]) {
    assert.deepEqual(createSearch(made(change))("zebra").map(({ id }) => id), ["right"], JSON.stringify(change));
  }
});

const why = (result) => result.why?.map(({ text, marked }) => (marked ? `[${text}]` : text)).join("");

test("the phrase that matched best is shown, and only if a word of it was typed", () => {
  const [toast] = search("little box that pops up and goes away");
  assert.equal(toast.id, "toast");
  assert.equal(why(toast), "[little] ‘Saved’ [box that pops up and goes away]");
  // By its name, and by words that only mean the same.
  assert.deepEqual(search("toast"), [{ id: "toast", why: undefined }]);
  assert.equal(why(createSearch(made({ phrases: ["tiny picture"] }))("small photo")[0]), undefined);
  // A common word is not marked by itself.
  assert.equal(why(createSearch(made({ phrases: ["zebra in the grass with stripes"] }))("the zebra")[0]), "[zebra] in the grass with stripes");
});

const split = (text) => text.toLowerCase().replace(/['’]/g, "").match(/[\p{L}\p{N}]+/gu) ?? [];

// Says if two words are forms of one word, or if the typed one is the other with a
// letter left out, two letters swapped, or a consonant doubled. Written apart from the
// search's own rules, so that the two check each other.
function isClose(marked, typed) {
  if (marked === typed) return true;
  let same = 0;
  while (same < marked.length && marked[same] === typed[same]) same++;
  // The less the two share, the fewer endings count: "only" is no form of "one" or "on".
  const ending = same < 3 ? /^(s|es|ing)?$/ : same < 4 ? /^(e|n|s|es|[bp]?(ed|ing))?$/ : /^(e|n|s|es|ly|[bp]?(ed|ing))?$/;
  if (same > 0 && ending.test(marked.slice(same)) && ending.test(typed.slice(same))) return true;

  const [right, slip] = [marked, typed].map((word) => word.replace(/e?s$/, ""));
  const [oneRight, oneSlip] = [right, slip].map((word) => word.replace(/([^aeiou])\1+/g, "$1"));
  if (oneSlip.length < 5 || slip[0] !== right[0]) return false;
  const slips = [...right].flatMap((letter, at) => [
    right.slice(0, at) + right.slice(at + 1),
    right.slice(0, at) + (right[at + 1] ?? "") + letter + right.slice(at + 2),
  ]);
  return oneSlip === oneRight || slips.includes(slip);
}

test("this file tells a form or a misspelling of a word from another word", () => {
  for (const [marked, typed] of [["pops", "popped"], ["goes", "going"], ["show", "shown"], ["tab", "tabbed"], ["dropdown", "dropdwon"], ["skeleton", "skelton"], ["buttons", "buttton"]]) {
    assert.ok(isClose(marked, typed), `${marked}, ${typed}`);
  }
  for (const [marked, typed] of [["only", "one"], ["only", "on"], ["over", "hover"], ["cart", "chart"], ["border", "order"], ["options", "caption"], ["click", "clock"], ["version", "session"], ["around", "round"], ["step", "steep"], ["app", "apply"], ["filters", "filler"]]) {
    assert.ok(!isClose(marked, typed), `${marked}, ${typed}`);
  }
});

// Checks every marked word in the results and returns how many there were.
function checkMarks(find, description) {
  const typed = split(description);
  const pairs = typed.slice(1).map((word, index) => typed[index] + word);
  let checked = 0;
  for (const { why: parts = [] } of find(description)) {
    for (const { text } of parts.filter(({ marked }) => marked)) {
      const words = split(text);
      words.forEach((word, index) => {
        // "pops up" also answers to "popup".
        const pair = (first, second) => (first && second ? first.replace(/s$/, "") + second : word);
        const forms = [word, pair(word, words[index + 1]), pair(words[index - 1], word)];
        assert.ok(forms.some((form) => [...typed, ...pairs].some((other) => isClose(form, other))), `"${word}" for "${description}"`);
        checked++;
      });
    }
  }
  return checked;
}

const MISSPELLED = ["dropdwon you can type", "keybord outlin", "chekcout", "disapears", "buttton", "sreen"];
const TAKEN_BEFORE = ["text that shows on hover", "pie chart", "order summary", "image caption", "clock", "session expired", "round", "one question at a time", "filler text", "news feed"];

test("every marked word was typed, or is a form or a misspelling of a typed word", () => {
  const described = [...phrases, ...TUNED_ON].map(([text]) => text);
  let checked = 0;
  for (const description of [...described, ...MISSPELLED, ...TAKEN_BEFORE, "popup", "pop up", "drop down", "scrolled lists", "small photo"]) {
    for (const { id, why: parts } of search(description)) {
      if (!parts) continue;
      assert.ok(terms[id].phrases.includes(parts.map(({ text }) => text).join("")));
      assert.ok(parts.some(({ marked }) => marked));
    }
    checked += checkMarks(search, description);
  }
  assert.ok(checked > 300, `${checked}`);
  for (const description of MISSPELLED) assert.ok(checkMarks(search, description) > 0, description);
});

// One made-up term for each word that the real terms use, so that a match by any part
// of a term shows as a marked word.
const vocabulary = new Set(Object.values(terms).flatMap((term) => split([term.name, ...term.otherNames.names, ...term.phrases, ...term.tags, term.meaning].join(" "))));
const eachWord = createSearch(
  Object.fromEntries([...vocabulary].map((word) => [`for-${word}`, { name: "", otherNames: { names: [] }, phrases: [word], tags: [], meaning: "" }])),
);

test("a correctly spelled word is not taken for another word", () => {
  assert.ok(WEB_WORDS.length >= 100);
  for (const word of [...WEB_WORDS, ...TAKEN_BEFORE.flatMap(split), "only", "apply", "reply"]) checkMarks(eachWord, word);
  for (const word of ["chart", "pie chart", "order summary", "image caption", "clock", "session expired", "round", "apply", "filler", "news"]) {
    assert.deepEqual(ids(word), [], word);
  }
});

test("a misspelled word still finds its term", () => {
  for (const [typo, id] of [
    ["dropdwon", "combobox"],
    ["skelton", "skeleton"],
    ["notificaton", "toast"],
    ["mesage", "toast"],
    ["keyborad", "focus-indicator"],
    ["heirarchy", "visual-hierarchy"],
    ["popovr", "popover"],
  ]) {
    assert.equal(ids(typo)[0], id, typo);
  }
});

test("a very long description, and one about something else, break nothing", () => {
  for (const long of ["x".repeat(1000), "little box ".repeat(91), Array.from({ length: 1000 }, (_, i) => `w${i}`).join(" "), ...ABOUT_SOMETHING_ELSE, ...TAKEN_FOR_ANOTHER]) {
    assert.ok(search(long).length <= 3);
  }
  assert.ok(ids("little box ".repeat(91)).includes("toast"));
});

test("words that JavaScript itself uses, and broken characters, are only words", () => {
  for (const odd of ["constructor", "__proto__ toString hasOwnProperty", "\ud800", "🙂", "日本語"]) assert.deepEqual(search(odd), []);
});
