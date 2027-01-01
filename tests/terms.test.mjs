// The rules for term files, one test each, and one real build with a broken file.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { readTerms } from "../src/terms.mjs";

const repository = path.join(import.meta.dirname, "..");
const skeleton = readFileSync(path.join(repository, "content/terms/skeleton.json"), "utf8");
const emptyState = readFileSync(path.join(repository, "content/terms/empty-state.json"), "utf8");

// Reads a folder that holds the Skeleton term, changed by `change`, and Empty
// state, because the two link to each other.
function read(change, file = "skeleton.json") {
  const root = mkdtempSync(path.join(tmpdir(), "terms-"));
  try {
    mkdirSync(path.join(root, "content/terms"), { recursive: true });
    for (const folder of ["skeleton", "empty-state"]) {
      mkdirSync(path.join(root, "public/examples", folder), { recursive: true });
      writeFileSync(path.join(root, "public/examples", folder, "index.html"), "");
    }
    writeFileSync(path.join(root, "content/terms/empty-state.json"), emptyState);
    const term = JSON.parse(skeleton);
    const changed = change(term) ?? term;
    const content = typeof changed === "string" ? changed : JSON.stringify(changed);
    writeFileSync(path.join(root, "content/terms", file), content);
    return readTerms(root);
  } finally {
    rmSync(root, { recursive: true });
  }
}

function refuses(change, problem, file = "skeleton.json") {
  assert.throws(
    () => read(change, file),
    ({ message }) => {
      const lines = message.split("\n");
      assert.ok(lines.includes(`content/terms/${file}: ${problem}`), message);
      return true;
    },
  );
}

test("accepts the real term, with or without good to know", () => {
  assert.equal(read(() => {}).skeleton.name, "Skeleton");
  assert.equal(read((term) => void (term.goodToKnow = "Keep it short.")).skeleton.goodToKnow, "Keep it short.");
});

for (const part of Object.keys(JSON.parse(skeleton))) {
  test(`refuses a term without ${part}`, () => refuses((term) => void delete term[part], `${part} is missing`));
}

test("refuses an empty part", () => {
  refuses((term) => void (term.meaning = " "), "meaning is empty");
  refuses((term) => void (term.phrases = []), "phrases is empty");
  refuses((term) => void (term.lookalikes = []), "lookalikes is empty");
});

test("refuses a source without its quote", () => {
  refuses((term) => void delete term.sources[1].quote, "sources.1.quote is missing");
});

test("refuses a part it does not know, such as a misspelled one", () => {
  refuses((term) => void (term.goodToKno = "x"), 'Unrecognized key: "goodToKno"');
});

test("refuses fewer than 3 different publishers", () => {
  const problem = "sources has 2 different publishers, fewer than 3";
  refuses((term) => void term.sources.splice(2), problem);
  refuses((term) => {
    term.sources[2].publisher = "Ant Design";
    term.sources[3].publisher = "Fluent 2";
  }, problem);
});

test("refuses a publisher that is not on the list, such as another spelling of one", () => {
  for (const publisher of ["IBM Carbon", "carbon", "Example"]) {
    refuses(
      (term) => void (term.sources[2].publisher = publisher),
      "sources.2.publisher is not on the list of publishers in src/terms.mjs",
    );
  }
});

test("refuses a group that is not on the list, or a place in it that is not a whole number", () => {
  refuses((term) => void (term.group = "Loading"), "group is not on the list of groups in src/terms.mjs");
  for (const position of [0, 1.5]) assert.throws(() => read((term) => void (term.position = position)), /: position /);
});

test("refuses two sources with the same link", () => {
  const same = (change) => (term) => void (term.sources[1].link = change(term.sources[0].link));
  refuses(same((link) => link), "sources.1.link is the same page as an earlier source");
  refuses(same((link) => `${link.slice(0, -1)}#when`), "sources.1.link is the same page as an earlier source");
});

test("refuses a quote of more than 25 words and accepts one of 25", () => {
  const quote = (count) => (term) => void (term.sources[0].quote = Array(count).fill("word").join(" "));
  assert.ok(read(quote(25)));
  refuses(quote(26), "sources.0.quote has more than 25 words");
  // Joined by a hyphen, a dash or a slash, they are still two words.
  for (const joined of ["one-two", "one\u2014two", "one\u2013two", "one/two"]) {
    const long = `${joined} ${Array(24).fill("word").join(" ")}`;
    refuses((term) => void (term.sources[0].quote = long), "sources.0.quote has more than 25 words");
  }
  assert.ok(read((term) => void (term.sources[0].quote = `${Array(25).fill("word").join(" ")} -`)));
});

test("refuses a link that is not https", () => {
  for (const link of ["http://ant.design/", "javascript:alert(1)", "ant.design"]) {
    refuses((term) => void (term.sources[0].link = link), "sources.0.link is not an https link");
  }
});

test("refuses a read date that is not a date", () => {
  refuses((term) => void (term.sources[0].read = "yesterday"), "sources.0.read is not a date such as 2026-12-31");
});

test("refuses a search phrase that contains the term or another name for it", () => {
  refuses((term) => void term.phrases.push("SKELETONS on a page"), 'phrases.4 contains the name "Skeleton"');
  refuses((term) => void term.phrases.push("grey shimmer effect"), 'phrases.4 contains the name "Shimmer"');
});

test("refuses a question that contains the term, a word of it or another name for it", () => {
  const ask = (question) => (term) => void (term.question = question);
  const problem = (word) => `question contains "${word}", which gives the answer away`;
  refuses(ask("What is a SKELETON?"), problem("skeleton"));
  refuses(ask("What are these skeletons?"), problem("skeleton"));
  refuses(ask("What is a shimmer?"), problem("shimmer"));
  refuses(ask("What is a skeleton-screen?"), problem("skeleton screen"));
  const otherNames = { names: [], text: "None found." };
  const named = (question) => (term) => void Object.assign(term, { name: "Empty state", otherNames, question });
  refuses(named("What is this state?"), problem("state"));
  refuses(named("What does an empty list show?"), problem("empty"));
  assert.ok(read(named("What is this statement about emptying?")));
});

test("refuses other names that differ between the list and the text", () => {
  refuses(
    (term) => void term.otherNames.names.pop(),
    'otherNames.text has “Shimmer”, which is not in the list of names; add it there, or remove the quotes if it is not another name',
  );
  refuses(
    (term) => void term.otherNames.names.push("Placeholder"),
    'otherNames.names.3 "Placeholder" is not in the text',
  );
  refuses(
    (term) => void (term.otherNames.text += ' "Ghost" too.'),
    "otherNames.text has straight quotes; put each name in “ and ”",
  );
});

test("accepts a term that has no other names", () => {
  assert.ok(read((term) => void (term.otherNames = { names: [], text: "None found." })));
});

test("refuses a lookalike that links to a missing term, and accepts one that exists", () => {
  const link = (id) => (term) => void (term.lookalikes[0] = { term: id, difference: "Different." });
  refuses(link("spinner"), 'links to the term "spinner", which does not exist');
  assert.ok(read(link("skeleton")));
});

test("refuses a lookalike with both a link and a name, or neither", () => {
  const problem = "lookalikes.0 needs either a term to link to or a plain name";
  refuses((term) => void (term.lookalikes[0].term = "skeleton"), problem);
  refuses((term) => void delete term.lookalikes[0].name, problem);
});

test("refuses an example that does not exist", () => {
  refuses(
    (term) => void (term.example.folder = "missing"),
    'uses the example "missing", which does not exist in public/examples',
  );
});

test("refuses a file that is not valid JSON or is badly named", () => {
  assert.throws(() => read(() => "{"), /content\/terms\/skeleton\.json: is not valid JSON/);
  refuses(() => {}, "must be named with lowercase words joined by hyphens, then .json", "Empty State.json");
});

test("a real build stops on a broken term file and says why", () => {
  // Inside the repository, so that the copy finds node_modules.
  mkdirSync(path.join(repository, ".tmp"), { recursive: true });
  const copy = mkdtempSync(path.join(repository, ".tmp/broken-"));
  try {
    for (const name of ["astro.config.mjs", "content", "package.json", "public", "scripts", "site", "src"]) {
      cpSync(path.join(repository, name), path.join(copy, name), { recursive: true });
    }
    const term = JSON.parse(skeleton);
    term.sources.splice(2);
    term.question = "What is a skeleton?";
    writeFileSync(path.join(copy, "content/terms/skeleton.json"), JSON.stringify(term));
    const { question, ...unasked } = JSON.parse(emptyState);
    assert.ok(question);
    writeFileSync(path.join(copy, "content/terms/empty-state.json"), JSON.stringify(unasked));

    const build = spawnSync(process.execPath, ["scripts/build.mjs"], { cwd: copy, encoding: "utf8" });
    assert.notEqual(build.status, 0);
    for (const problem of [
      "skeleton.json: sources has 2 different publishers",
      'skeleton.json: question contains "skeleton"',
      "empty-state.json: question is missing",
    ]) {
      assert.ok((build.stdout + build.stderr).includes(`content/terms/${problem}`), problem);
    }
    assert.ok(!existsSync(path.join(copy, "dist/preview")));
  } finally {
    rmSync(copy, { recursive: true });
  }
});
