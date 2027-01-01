// Finds terms from a description in everyday words. There is no page code here,
// so a script can use it too:
//
//   import { createSearch } from "./src/search.mjs";
//   import { readTerms } from "./src/terms.mjs";
//   createSearch(readTerms())("dropdown you can type in");
//
// Everything in this file must be true of English in general. Nothing may be
// added to help one term or one description.

import MiniSearch from "minisearch";

const MAX_RESULTS = 3;
// A term must match more than this share of the description's words, so that one
// shared word in a long sentence about something else finds nothing. A synonym or
// a typo counts for less than a whole word.
const MIN_SHARE = 0.15;
// Terms that score much lower than the best one are left out.
const MIN_OF_BEST = 0.15;

const WEIGHTS = { name: 3, otherNames: 3, phrases: 2, tags: 1.5, meaning: 2 };
const SYNONYM_WEIGHT = 0.6;
const TYPO_WEIGHT = 0.5;

// Words that say little about what someone pictures.
const COMMON = `
  a an the this that these those it its and or but nor so if then than as of to in into on onto at by for from with
  without about i im me my we us our you your he him his she her they them their is isnt are arent was were be been
  being am do does doing did dont doesnt have has had having can cant could will wont would should shall may might
  must not yes there here where when while what which who whom whose why how want wants need needs like just very
  really some any something anything thing things stuff kind sort get gets got let lets make makes made making put
  also too much more most`;

// Words that mean nearly the same in everyday English, one group to a line.
const SYNONYMS = `
  small, little, tiny, mini, short
  big, large, huge, long
  quick, fast, brief
  moment, second, instant
  show, appear, display, reveal, visible, shown, pop up, come up, turn up
  hide, hidden, conceal, tuck away
  disappear, vanish, fade, go away
  open, expand, unfold
  choose, pick, select, chosen, chose
  choice, option
  type, write, enter, typing
  field, input, text box
  click, press, tap
  message, note, notice, notification, alert
  box, panel, card, window, bubble
  page, screen, site, website, app
  load, wait
  arrive, come, ready
  empty, blank, nothing, none, no
  data, content, information
  detail, info, information
  finish, complete, done
  step, stage, phase
  start, begin, first
  grey, gray
  outline, border, ring, edge
  highlight, emphasize, stand out
  notice, see, look, view
  main, important, matter
  scary, overwhelming, intimidating, confusing, daunting
  messy, cluttered, crowded
  same, equal, identical, alike
  join, attach, connect, stick, stuck
  split, separate, divide
  row, line, bar
  beside, next to
  extra, additional, advanced
  change, switch, toggle
  find, search, look for
  remove, delete, get rid of
  move, jump, shift, slide
  fake, pretend, placeholder, dummy
  user, people, person, someone, visitor
  multiple, several, many
  only, one, single
  top, above, over
  automatic, by itself, on its own
  picture, image, photo
  part, section`;

// "can’t" and "cant" are the same word, and so are "user" and "user’s".
const WORD = /[\p{L}\p{N}]+(?:['’]\p{L}+)*/gu;
const plain = (word) => word.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/['’]s$/, "").replace(/['’]/g, "");

// Cuts the ending off, so that "pops", "popped" and "popping" are one word. What is
// left need not be a word itself. "ly" needs three letters before it, because "only"
// does not come from "on" or "one".
function stem(word) {
  let rest = word;
  if (/ies$/.test(rest) && rest.length > 4) rest = `${rest.slice(0, -3)}y`;
  else if (/(x|o|ch|sh|ss)es$/.test(rest)) rest = rest.slice(0, -2);
  else if (/[^siu]s$/.test(rest) && rest.length > 3 && rest !== "news") rest = rest.slice(0, -1);
  const cut = rest.match(/^(.*[aeiouy].*?)(?:ing|(?<!e)ed|(?<=...)ly)$/)?.[1];
  if (cut?.length > 1) {
    // "typing" comes from "type", but "tabbing" from "tab".
    if (/^[^aeiou]?[aeiouy][^aeiouwxy]$/.test(cut)) return `${cut}e`;
    rest = cut.replace(/([^aeiouylsz])\1$/, "$1");
  }
  return rest.length > 4 ? rest.replace(/e$/, "") : rest;
}

const common = new Set(COMMON.trim().split(/\s+/));
const meanings = new Map();
for (const group of SYNONYMS.trim().split("\n")) {
  const entries = group.split(",").map((entry) => entry.trim().split(" ").map(stem).join(""));
  for (const entry of entries) meanings.set(entry, [...(meanings.get(entry) ?? []), `means:${entries[0]}`]);
}

// Reads the words of a text. Each has the tokens it is found by: itself without its
// ending, the word it forms with a neighbor ("drop down" is "dropdown" too), and
// what these mean.
function readWords(text) {
  const words = [...text.matchAll(WORD)].map(({ 0: word, index }) => {
    const key = stem(plain(word));
    const isCommon = common.has(plain(word));
    const tokens = isCommon ? [] : [key, ...(meanings.get(key) ?? [])];
    return { key, isCommon, tokens, start: index, end: index + word.length };
  });
  words.slice(1).forEach((second, index) => {
    const first = words[index];
    if (/[,.;:!?()\n]/.test(text.slice(first.end, second.start))) return;
    const joined = first.key + second.key;
    const tokens = meanings.get(joined)?.slice() ?? [];
    if (!first.isCommon && !second.isCommon) tokens.push(joined);
    first.tokens.push(...tokens);
    second.tokens.push(...tokens);
  });
  return words;
}

const isMeaning = (token) => token.startsWith("means:");
const tokensOf = (words) => [...new Set(words.flatMap(({ tokens }) => tokens))];

// Says if a word is probably another one with one slip in it: a letter left out, two
// letters swapped, or a consonant doubled or not. A wrong or an extra letter does not
// count, and neither does a wrong first letter, because that is how different words
// differ: "clock" and "click", "chart" and "cart", "order" and "border".
function isTypo(typed, word) {
  const [single, singleWord] = [typed, word].map((text) => text.replace(/([^aeiou])\1+/g, "$1"));
  if (single.length < 5 || typed[0] !== word[0]) return false;
  let same = 0;
  while (same < typed.length && typed[same] === word[same]) same++;
  const swapped = word.slice(0, same) + (word[same + 1] ?? "") + (word[same] ?? "") + word.slice(same + 2);
  return single === singleWord || typed === swapped || typed === word.slice(0, same) + word.slice(same + 1);
}

/**
 * @typedef {{ name: string, otherNames: { names: string[] }, phrases: string[], tags: string[], meaning: string }} Term
 * @typedef {{ text: string, marked: boolean }[]} Why The phrase that matched best, in parts.
 *
 * Takes terms as readTerms() returns them. Returns a function that gives the ids of
 * the terms that fit a description, best first.
 *
 * @param {Record<string, Term>} terms
 * @returns {(description: string) => { id: string, why?: Why }[]}
 */
export function createSearch(terms) {
  const known = new Set();
  const index = new MiniSearch({
    fields: Object.keys(WEIGHTS),
    extractField: (term, field) => (field === "otherNames" ? term.otherNames.names : term[field]),
    stringifyField: (value) => [value].flat().join("\n"),
    tokenize: (text) => {
      const tokens = tokensOf(readWords(text));
      for (const token of tokens) known.add(token);
      return tokens;
    },
    processTerm: (token) => token,
  });
  index.addAll(Object.entries(terms).map(([id, term]) => ({ ...term, id })));

  return (description) => {
    const words = readWords(description);
    const typed = new Set(words.map(({ key }) => key));
    // How sure a match by this token is. What is not the visitor's own is a typo's
    // right spelling.
    const own = new Set(tokensOf(words));
    const weigh = (token) => (isMeaning(token) ? SYNONYM_WEIGHT : own.has(token) ? 1 : TYPO_WEIGHT);
    for (const { key, tokens } of words) {
      // A word that some term uses is not a typo of another.
      if (tokens.includes(key) && !known.has(key)) tokens.push(...[...known].filter((word) => isTypo(key, word)));
    }
    const telling = words.filter(({ tokens }) => tokens.length > 0);
    const found = index.search(description, {
      tokenize: () => tokensOf(words),
      boost: WEIGHTS,
      boostTerm: weigh,
    });
    return found
      .filter(({ score, queryTerms }) => {
        const sure = telling.map(({ tokens }) =>
          Math.max(0, ...tokens.filter((token) => queryTerms.includes(token)).map(weigh)),
        );
        const share = sure.reduce((sum, weight) => sum + weight, 0) / telling.length;
        return share > MIN_SHARE && score >= found[0].score * MIN_OF_BEST;
      })
      .slice(0, MAX_RESULTS)
      .map(({ id, terms: matched }) => ({ id, why: explain(terms[id].phrases, typed, matched) }));
  };
}

// Picks the phrase with the most matching words and marks them. A word that matches
// only by its meaning is not marked, because nobody typed it. A common word such as
// "and" is marked if it was typed and stands in a row with a matching word.
function explain(phrases, typed, matched) {
  let best = { count: 0 };
  for (const phrase of phrases) {
    const words = readWords(phrase).map((word) => ({
      ...word,
      matches: word.tokens.some((token) => !isMeaning(token) && matched.includes(token)),
    }));
    const count = words.filter(({ matches }) => matches).length;
    const share = count / words.length;
    if (count > best.count || (count === best.count && share > best.share)) best = { count, share, phrase, words };
  }
  if (best.count === 0) return undefined;

  const { phrase, words } = best;
  const parts = [];
  let end = 0;
  for (let index = 0; index < words.length; index++) {
    const first = index;
    const isMarked = ({ matches, isCommon, key }) => matches || (isCommon && typed.has(key));
    while (index < words.length && isMarked(words[index])) index++;
    const row = words.slice(first, index);
    if (!row.some(({ matches }) => matches)) continue;
    parts.push({ text: phrase.slice(end, row[0].start), marked: false });
    parts.push({ text: phrase.slice(row[0].start, row.at(-1).end), marked: true });
    end = row.at(-1).end;
  }
  parts.push({ text: phrase.slice(end), marked: false });
  return parts.filter(({ text }) => text);
}
