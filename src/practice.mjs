// Decides what practice asks and when a word returns. There is no page code here,
// and the time is always given, so a test can choose it.
//
// Progress holds the words that were seen, by id. A missed word has the step it is
// at and the day it is due. A word that was right the first time, or learned since,
// is "known" and does not return.
//
// Visitors' browsers keep this for months. So later versions must still read this
// form, and renaming a term's file makes its word new again for everyone.

const ROUND = 8;
const CHOICES = 4;
// How many days a word stays away at each step.
const DAYS = [1, 3, 7, 21];
// Time zones are up to 26 hours apart, so after a flight today can be two days ago.
const MAX_TRAVEL = 2;

/**
 * @typedef {{ name: string, group: string, lookalikes: { term?: string }[] }} Term
 * @typedef {{ step: number, due: number }} Missed
 * @typedef {Record<string, Missed | "known">} Progress
 */

// The number of the visitor's calendar day. Counted as if in UTC, where every day is
// 24 hours long, so that a clock change cannot move it.
/** @param {Date} now */
const dayOf = (now) => Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;

/** @type {<Item>(items: Item[]) => Item[]} */
function shuffle(items) {
  const mixed = [...items];
  for (let last = mixed.length - 1; last > 0; last--) {
    const other = Math.floor(Math.random() * (last + 1));
    [mixed[last], mixed[other]] = [mixed[other], mixed[last]];
  }
  return mixed;
}

// Damaged data is the same as none.
/** @type {(saved: string | null) => Record<string, any>} */
function parse(saved) {
  try {
    const data = JSON.parse(saved ?? "");
    return data instanceof Object && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

/**
 * Reads saved progress. Leaves out what is damaged and terms that do not exist.
 *
 * A word that is due later than it can be was answered while the clock was ahead, or
 * the clock is behind now. It is due today, or it might not return for years. It goes
 * back a step, so that a right answer repeats the wait and does not skip it.
 *
 * @param {string | null} saved
 * @param {string[]} ids
 * @param {Date} now
 */
export function readProgress(saved, ids, now) {
  const data = parse(saved);
  const today = dayOf(now);
  /** @type {Progress} */
  const progress = {};
  for (const id of ids) {
    const word = data[id];
    if (word === "known") progress[id] = word;
    else if (Number.isInteger(word?.step) && word.step in DAYS && Number.isInteger(word.due)) {
      const { step, due } = word;
      progress[id] = due > today + DAYS[step] + MAX_TRAVEL ? { step: step - 1, due: today } : { step, due };
    }
  }
  return progress;
}

/**
 * Returns what to save: what is saved now with these words changed. All else stays as
 * it is, because a page that was opened long ago does not know the newest terms.
 *
 * @param {string | null} saved
 * @param {Progress} changed
 */
export const addToSaved = (saved, changed) => JSON.stringify({ ...parse(saved), ...changed });

/**
 * Returns the new state of a word after an answer.
 *
 * @param {Missed | "known" | undefined} word
 * @param {boolean} isRight
 * @param {Date} now
 * @returns {Missed | "known"}
 */
export function answer(word, isRight, now) {
  const today = dayOf(now);
  if (!isRight) return { step: 0, due: today + DAYS[0] };
  if (word === undefined || word === "known") return "known";
  if (word.due > today) return word; // Extra practice moves nothing.
  const step = word.step + 1;
  return step < DAYS.length ? { step, due: today + DAYS[step] } : "known";
}

/**
 * Returns in how many days a word returns, or undefined if it does not.
 *
 * @param {Missed | "known" | undefined} word
 * @param {Date} now
 */
export const daysUntil = (word, now) => (typeof word === "object" ? Math.max(0, word.due - dayOf(now)) : undefined);

/**
 * Picks the words to ask: those that are due, oldest first, then new ones. None are
 * left if nothing is due and every word was seen.
 *
 * @param {Progress} progress
 * @param {string[]} ids
 * @param {Date} now
 */
export function pickRound(progress, ids, now) {
  /** @param {string} id */
  const dueOn = (id) => /** @type {Missed} */ (progress[id]).due;
  const due = ids.filter((id) => daysUntil(progress[id], now) === 0).sort((a, b) => dueOn(a) - dueOn(b));
  const unseen = ids.filter((id) => !progress[id]);
  return [...due, ...shuffle(unseen)].slice(0, ROUND);
}

/** @param {string[]} ids */
export const pickExtraRound = (ids) => shuffle(ids).slice(0, ROUND);

/**
 * Picks the names to choose from, in random order: the right one and the three that
 * are most like it.
 *
 * @param {Record<string, Term>} terms
 * @param {string} id
 */
export function pickChoices(terms, id) {
  const { group, lookalikes } = terms[id];
  /** @param {string} other */
  const distance = (other) => {
    if (lookalikes.some(({ term }) => term === other)) return 0;
    return terms[other].group === group ? 1 : 2;
  };
  const others = shuffle(Object.keys(terms).filter((other) => other !== id));
  others.sort((a, b) => distance(a) - distance(b));
  return shuffle([id, ...others.slice(0, CHOICES - 1)]);
}
