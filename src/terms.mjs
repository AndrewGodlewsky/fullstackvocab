// Reads the term files and holds the rules they must follow. A broken file stops
// the build with a message that names the file and the problem.
//
// Plain JavaScript, because the project has no types for Node's own modules.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "astro/zod";

const FOLDER = "content/terms";
const MIN_PUBLISHERS = 3;
const MAX_QUOTE_WORDS = 25;

// The sources that may be used, spelled as the site shows them. Read a new
// source's license, terms and robots.txt before adding it here. Two text licenses
// are still unchecked: Fluent 2's site and W3C's WCAG pages. Use only links and
// short quotes from those.
const PUBLISHERS = ["Ant Design", "Carbon", "Fluent 2", "GOV.UK", "MDN", "Primer", "USWDS", "W3C"];

// The home page shows the groups in this order.
export const GROUPS = [
  "Tell people what is happening",
  "Let people choose",
  "Show more without the clutter",
  "Guide people through a page",
];

const text = z.string().trim().min(1, "is empty");
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be lowercase words joined by hyphens");

// Lowercase words only, so "Empty-State" matches "empty state".
const words = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// Words joined by a dash or a slash count one by one.
const countWords = (value) => value.split(/[\s\p{Pd}/]+/u).filter(Boolean).length;

// The address of the page itself, without the place on it that a link points to.
const pageOf = (link) => link.replace(/#.*/, "").replace(/\/$/, "").toLowerCase();

export const termSchema = z
  .strictObject({
    name: text,
    domain: text,
    group: text.refine((group) => GROUPS.includes(group), "is not on the list of groups in src/terms.mjs"),
    // The place within the group on the home page.
    position: z.int().positive(),
    tags: z.array(text).min(1, "is empty"),
    phrases: z.array(text).min(1, "is empty"),
    meaning: text,
    // What practice asks about the picture on the term's card.
    question: text,
    // The page shows the text. The search phrases are checked against the names,
    // so the two must hold the same ones.
    otherNames: z.strictObject({ names: z.array(text), text }),
    lookalikes: z
      .array(
        z
          .strictObject({ term: slug.optional(), name: text.optional(), difference: text })
          .refine(({ term, name }) => !term !== !name, "needs either a term to link to or a plain name"),
      )
      .min(1, "is empty"),
    goodToKnow: text.optional(),
    samplePrompt: text,
    example: z.strictObject({ folder: slug, shows: text, instructions: text }),
    sources: z.array(
      z.strictObject({
        publisher: text.refine(
          (publisher) => PUBLISHERS.includes(publisher),
          "is not on the list of publishers in src/terms.mjs",
        ),
        // Says which page, when a term has several from one publisher.
        page: text.optional(),
        link: z.url({ protocol: /^https$/, error: "is not an https link" }),
        read: z.iso.date("is not a date such as 2026-12-31"),
        quote: text.refine(
          (quote) => countWords(quote) <= MAX_QUOTE_WORDS,
          `has more than ${MAX_QUOTE_WORDS} words`,
        ),
      }),
    ),
    aiSuggested: z.boolean(),
  })
  .superRefine((term, context) => {
    const report = (path, message) => context.addIssue({ code: "custom", path, message });

    const publishers = new Set(term.sources.map((source) => source.publisher));
    if (publishers.size < MIN_PUBLISHERS) {
      report(["sources"], `has ${publishers.size} different publishers, fewer than ${MIN_PUBLISHERS}`);
    }
    const pages = term.sources.map((source) => pageOf(source.link));
    pages.forEach((page, index) => {
      if (pages.indexOf(page) < index) report(["sources", index, "link"], "is the same page as an earlier source");
    });

    const { names, text } = term.otherNames;
    const known = [term.name, ...names].map(words);
    if (text.includes('"')) report(["otherNames", "text"], "has straight quotes; put each name in “ and ”");
    for (const [, quoted] of text.matchAll(/“([^”]*)”/g)) {
      if (!known.includes(words(quoted))) {
        report(["otherNames", "text"], `has “${quoted}”, which is not in the list of names; add it there, or remove the quotes if it is not another name`);
      }
    }
    names.forEach((name, index) => {
      if (` ${words(text)} `.includes(` ${words(name)} `)) return;
      report(["otherNames", "names", index], `"${name}" is not in the text`);
    });

    term.phrases.forEach((phrase, index) => {
      for (const name of [term.name, ...names]) {
        if (words(phrase).includes(words(name))) report(["phrases", index], `contains the name "${name}"`);
      }
    });

    for (const name of new Set([...known, ...words(term.name).split(" ")])) {
      const isAsked = [name, `${name}s`].some((word) => ` ${words(term.question)} `.includes(` ${word} `));
      if (isAsked) report(["question"], `contains "${name}", which gives the answer away`);
    }
  });

// Returns every term under its file name, such as { skeleton: { name: ... } }, or
// throws one error that lists every problem.
export function readTerms(root = process.cwd()) {
  const files = readdirSync(path.join(root, FOLDER)).sort();
  /** @type {Record<string, z.infer<typeof termSchema>>} */
  const terms = {};
  const problems = [];

  for (const file of files) {
    const report = (problem) => problems.push(`${FOLDER}/${file}: ${problem}`);
    const id = path.basename(file, ".json");
    if (!file.endsWith(".json") || !slug.safeParse(id).success) {
      report("must be named with lowercase words joined by hyphens, then .json");
      continue;
    }
    let data;
    try {
      data = JSON.parse(readFileSync(path.join(root, FOLDER, file), "utf8"));
    } catch (error) {
      report(`is not valid JSON: ${error.message}`);
      continue;
    }
    const result = termSchema.safeParse(data, {
      error: (issue) => (issue.input === undefined ? "is missing" : undefined),
    });
    for (const issue of result.error?.issues ?? []) report(`${issue.path.join(".")} ${issue.message}`.trim());
    if (!result.success) continue;

    const { lookalikes, example } = result.data;
    for (const { term } of lookalikes) {
      if (term && !files.includes(`${term}.json`)) report(`links to the term "${term}", which does not exist`);
    }
    if (!existsSync(path.join(root, "public/examples", example.folder, "index.html"))) {
      report(`uses the example "${example.folder}", which does not exist in public/examples`);
    }
    terms[id] = result.data;
  }

  if (problems.length > 0) throw new Error(`Broken term files:\n${problems.join("\n")}`);
  return terms;
}
