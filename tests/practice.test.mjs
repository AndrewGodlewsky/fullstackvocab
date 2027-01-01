// What practice asks and when a word returns. The page around it is in
// practice.spec.ts.

import assert from "node:assert/strict";
import { test } from "node:test";
import { addToSaved, answer, daysUntil, pickChoices, pickExtraRound, pickRound, readProgress } from "../src/practice.mjs";
import { readTerms } from "../src/terms.mjs";

const terms = readTerms();
const ids = Object.keys(terms);
// A time on a day of the visitor's calendar. Day 32 of January is February 1.
const at = (day, hour = 12, minute = 0) => new Date(2026, 0, day, hour, minute);
const due = (word, now) => pickRound({ toast: word }, ["toast"], now).length === 1;

test("a missed word returns after 1, 3, 7 and 21 days, not a day sooner, and then is learned", () => {
  let word = answer(undefined, false, at(1));
  let day = 1;
  for (const days of [1, 3, 7, 21]) {
    assert.equal(daysUntil(word, at(day)), days);
    for (let wait = 0; wait < days; wait++) assert.ok(!due(word, at(day + wait, 23, 59)), `${wait} of ${days} days`);
    assert.ok(due(word, at(day + days, 0, 0)));
    day += days;
    word = answer(word, true, at(day));
  }
  assert.equal(word, "known");
  assert.equal(daysUntil(word, at(day)), undefined);
  assert.ok(!due(word, at(day + 1000)));
});

test("a wrong answer starts again at 1 day, at every step, early, late and after it is learned", () => {
  const again = answer(undefined, false, at(10));
  assert.equal(daysUntil(again, at(10)), 1);
  for (const step of [0, 1, 2, 3]) {
    for (const days of [-30, -1, 0]) {
      const word = readProgress(JSON.stringify({ toast: { step, due: again.due - 1 + days } }), ids, at(10)).toast;
      assert.deepEqual(answer(word, false, at(10)), again);
    }
  }
  assert.deepEqual(answer("known", false, at(10)), again);
});

test("a word that is answered late waits from the day of the answer", () => {
  const word = answer(answer(undefined, false, at(1)), true, at(20));
  assert.equal(daysUntil(word, at(20)), 3);
});

test("a word that is right the first time is not scheduled", () => {
  assert.equal(answer(undefined, true, at(1)), "known");
});

test("a right answer before a word is due moves nothing", () => {
  const word = answer(answer(undefined, false, at(1)), true, at(2));
  for (const day of [2, 3, 4]) assert.deepEqual(answer(word, true, at(day)), word);
  assert.notDeepEqual(answer(word, true, at(5)), word);
  assert.equal(answer("known", true, at(1)), "known");
});

// In each, the clock changes at another time: at 2:00, at midnight, by half an hour,
// or not at all.
for (const [zone, january, july] of [
  ["America/New_York", 300, 240],
  ["Pacific/Auckland", -780, -720],
  ["America/Santiago", 180, 240],
  ["Australia/Lord_Howe", -660, -630],
  ["Asia/Kolkata", -330, -330],
]) {
  test(`days follow the calendar in ${zone}, on every day of a year`, () => {
    const before = process.env.TZ;
    process.env.TZ = zone;
    try {
      assert.deepEqual([at(1).getTimezoneOffset(), at(182).getTimezoneOffset()], [january, july]);
      for (let day = 1; day <= 365; day++) {
        const late = answer(undefined, false, at(day, 23, 59));
        assert.deepEqual(late, answer(undefined, false, at(day, 0, 0)));
        assert.ok(!due(late, at(day, 23, 59)) && due(late, at(day + 1, 0, 0)), `day ${day}`);
        const learned = answer({ step: 2, due: late.due - 1 }, true, at(day, 23, 59));
        assert.ok(!due(learned, at(day + 20, 23, 59)) && due(learned, at(day + 21, 0, 0)), `day ${day}, 21 days`);
      }
    } finally {
      if (before === undefined) delete process.env.TZ;
      else process.env.TZ = before;
    }
  });
}

test("a round has the words that are due, oldest first, then new ones, and at most 8", () => {
  const many = Array.from({ length: 30 }, (_, index) => `word-${index}`);
  const missedOn = (day) => answer(undefined, false, at(day));
  const progress = { "word-3": missedOn(5), "word-4": missedOn(2), "word-5": missedOn(4), "word-6": missedOn(9), "word-7": "known" };
  const round = pickRound(progress, many, at(9));
  assert.equal(round.length, 8);
  assert.deepEqual(round.slice(0, 3), ["word-4", "word-5", "word-3"]);
  assert.equal(new Set(round).size, 8);
  for (const id of round.slice(3)) assert.equal(progress[id], undefined);
  // The same 5 words, in the same order, 50 times: that does not happen by chance.
  const orders = Array.from({ length: 50 }, () => pickRound(progress, many, at(9)).slice(3).join());
  assert.ok(new Set(orders).size > 1);

  const allDue = Object.fromEntries(many.map((id, index) => [id, missedOn(30 - index)]));
  assert.deepEqual(pickRound(allDue, many, at(40)), many.slice(-8).reverse());
});

test("no round is left when nothing is due and every word was seen, except an extra one", () => {
  const progress = Object.fromEntries(ids.map((id) => [id, "known"]));
  progress.toast = answer(undefined, false, at(1));
  assert.deepEqual(pickRound(progress, ids, at(1)), []);
  const extra = pickExtraRound(ids);
  assert.equal(extra.length, 8);
  assert.equal(new Set(extra).size, 8);
  assert.ok(extra.every((id) => ids.includes(id)));
});

test("every term has four different names, in random order, with the right one among them", () => {
  for (const id of ids) {
    const places = new Set();
    for (let time = 0; time < 200; time++) {
      const choices = pickChoices(terms, id);
      assert.equal(new Set(choices.map((choice) => terms[choice].name)).size, 4, id);
      places.add(choices.indexOf(id));
    }
    assert.deepEqual([...places].sort(), [0, 1, 2, 3], id);
  }
});

test("the other names are lookalikes first, then from the same group, then others", () => {
  const some = (group, ...lookalikes) => ({ name: "", group, lookalikes: lookalikes.map((term) => ({ term })) });
  const made = {
    asked: some("one", "alike"),
    alike: some("two"),
    "same-1": some("one"),
    "same-2": some("one"),
    "other-1": some("two"),
    "other-2": some("three"),
  };
  for (let time = 0; time < 50; time++) {
    assert.deepEqual(pickChoices(made, "asked").sort(), ["alike", "asked", "same-1", "same-2"]);
    const two = pickChoices(made, "alike");
    assert.ok(two.includes("other-1"), "the only other term in its group");
  }
  // A plain name is not a term. Skeleton looks like Empty state and a spinner.
  assert.ok(pickChoices(terms, "skeleton").includes("empty-state"));
});

test("damaged data is left out, and the rest is kept", () => {
  const good = { step: 1, due: answer(undefined, false, at(1)).due };
  for (const damaged of [null, "", "{", "null", "[]", "3", '"toast"', "true", '{"toast":']) {
    assert.deepEqual(readProgress(damaged, ids, at(1)), {}, String(damaged));
  }
  const words = [null, 1, "", "learned", [], {}, { step: 1 }, { due: 1 }, { step: 4, due: 1 }, { step: -1, due: 1 }];
  words.push({ step: 0.5, due: 1 }, { step: "1", due: 1 }, { step: 1, due: "1" }, { step: 1, due: null }, { step: 1, due: 1.5 });
  for (const word of words) {
    const saved = JSON.stringify({ toast: word, popover: good, skeleton: "known" });
    assert.deepEqual(readProgress(saved, ids, at(1)), { popover: good, skeleton: "known" }, saved);
  }
});

test("a term that no longer exists is left out", () => {
  const saved = JSON.stringify({ gone: { step: 0, due: 1 }, old: "known", toast: "known" });
  assert.deepEqual(readProgress(saved, ids, at(1)), { toast: "known" });
});

test("saving changes only the words that were answered, whatever else is there", () => {
  const saved = '{"new":{"step":1,"due":9},"later":{"kind":"x"},"popover":[],"skeleton":{"step":3,"due":1e300},"toast":"known"}';
  const changed = { toast: { step: 0, due: 5 }, combobox: "known" };
  assert.deepEqual(JSON.parse(addToSaved(saved, changed)), { ...JSON.parse(saved), ...changed });
  assert.deepEqual(JSON.parse(addToSaved(saved, {})), JSON.parse(saved));
  for (const damaged of [null, "", "{", "null", "[1,2]", "3", '"toast"']) {
    assert.deepEqual(JSON.parse(addToSaved(damaged, changed)), changed, String(damaged));
  }
});

test("a word that is due later than it can be is due now, and a right answer repeats its wait", () => {
  const read = (word, day) => readProgress(JSON.stringify({ toast: word }), ids, at(day)).toast;
  const ahead = answer(undefined, false, new Date(2031, 5, 1));
  // Not only on the first day: nothing is saved by reading.
  for (const day of [5, 6, 100]) assert.ok(due(read(ahead, day), at(day)));
  const today = answer(undefined, false, at(5)).due - 1;
  for (const [step, days] of [1, 3, 7, 21].entries()) {
    const word = read({ step, due: 1e300 }, 5);
    assert.deepEqual(answer(word, true, at(5)), { step, due: today + days });
    assert.deepEqual(answer(word, false, at(5)), { step: 0, due: today + 1 });
    // After a flight across the date line, today is up to two days earlier.
    const flown = { step, due: today + days + 2 };
    assert.deepEqual(read(flown, 5), flown);
    assert.ok(due(read({ step, due: today + days + 3 }, 5), at(5)));
  }
});

test("a visit with the clock years behind does not change when a word is due", () => {
  const saved = JSON.stringify({ toast: { step: 3, due: answer(undefined, false, at(1)).due + 19 } });
  readProgress(saved, ids, new Date(2015, 0, 1));
  assert.equal(daysUntil(readProgress(saved, ids, at(1)).toast, at(1)), 20);
});
