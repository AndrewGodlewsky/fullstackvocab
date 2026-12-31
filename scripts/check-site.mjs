// Checks the built site before it is published.
//
//   node scripts/check-site.mjs [folder]
//
// The folder is dist/ unless another is named. Prints one line for each
// problem, starting with the file, and exits 1 if there is any.
//
// It reads pages with simple patterns, not a real parser. Input that could make
// a browser see something else (a comment, a "<" inside a tag, an address with
// "//" in CSS) is refused rather than worked out.
//
// Scripts must be files of this site. What they do is not worked out either: the
// policy in .github/workflows/deploy.yml is what limits them.

import { lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ORIGIN = "https://fullstackvocab.com";
const REQUIRED = ["index.html", "404.html"];
const ALLOWED_TYPES = [".html", ".css", ".js", ".svg", ".png", ".txt", ".xml", ".ico"];
const TEXT_TYPES = [".html", ".css", ".js", ".svg", ".txt", ".xml"];
// Files that change how Cloudflare serves the site. The deploy job writes the
// only one it uses.
const CONTROL_FILES = ["_worker.js", "_headers", "_redirects", "_routes.json"];
// A <link> with one of these only names an address. Any other rel loads it.
const NAMING_RELS = ["canonical", "alternate", "author", "license", "me", "next", "prev", "help"];

// Attributes that hold only text for people. In any other, an encoded character
// could spell something this check looks for.
const TEXT_ATTRIBUTES = ["alt", "aria-label", "content", "title"];

// These list the spaces that HTML knows. JavaScript's \s has more, such as a
// non-breaking space, which a browser reads as part of a name or value.
const TAG = /<([a-z][^ \t\n\f\r/>]*)((?:"[^"]*"|'[^']*'|[^"'>])*)(>?)/gi;
const ATTRIBUTE =
  /[ \t\n\f\r/]+([^ \t\n\f\r"'=<>/]+)(?:[ \t\n\f\r]*=[ \t\n\f\r]*(?:"([^"]*)"|'([^']*)'|([^ \t\n\f\r"'=<>`]+)))?/g;

const root = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, "..", "dist"));
const files = new Set();
const problems = [];
const report = (file, problem) => void problems.push(`${file}: ${problem}`);

function walk(folder) {
  for (const entry of readdirSync(path.join(root, folder), { withFileTypes: true })) {
    const file = path.posix.join(folder, entry.name);
    if (entry.isSymbolicLink()) report(file, "is a symlink");
    else if (entry.name.startsWith(".")) report(file, "starts with a dot, so the upload would leave it out");
    else if (CONTROL_FILES.includes(entry.name)) report(file, "is a Cloudflare control file");
    else if (entry.isDirectory()) walk(file);
    else if (!entry.isFile() || !ALLOWED_TYPES.includes(path.extname(entry.name)))
      report(file, `is not an allowed file type (${ALLOWED_TYPES.join(" ")})`);
    else files.add(file);
  }
}

// Returns a file's text, or nothing if a browser could read it in another
// encoding than this check does, and so see something else.
function readText(file) {
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(path.join(root, file)));
  } catch {
    return report(file, "is not valid UTF-8");
  }
  if (text.includes("\0")) return report(file, "contains a zero byte");
  const declared = text.match(/<\?xml[^>]*encoding\s*=\s*["']([^"']*)/i)?.[1];
  if (declared !== undefined && declared.toLowerCase() !== "utf-8")
    return report(file, `declares another encoding than utf-8: ${declared}`);
  return text;
}

// Finds the file an address is served from, as Cloudflare does: /a/ is
// a/index.html, and /a is a or a.html. The names come from the folder listing,
// so a wrong capital letter fails on Windows too.
function exists(pathname) {
  let file;
  try {
    file = decodeURIComponent(pathname).slice(1);
  } catch {
    return false;
  }
  if (file === "" || file.endsWith("/")) return files.has(`${file}index.html`);
  return [file, `${file}.html`, `${file}/index.html`].some((name) => files.has(name));
}

function checkAddress(file, address, isLoaded) {
  let url;
  try {
    url = new URL(address, `${ORIGIN}/${file}`);
  } catch {
    return report(file, `has an address that cannot be read: ${address}`);
  }
  if (url.protocol === "javascript:") report(file, `contains a script: ${address}`);
  else if (url.origin === ORIGIN) {
    if (!exists(url.pathname)) report(file, `refers to a missing file: ${address}`);
  } else if (isLoaded) report(file, `loads something from outside the site: ${address}`);
}

function checkCss(file, css) {
  if (/\/\/|https?:|\\/i.test(css)) report(file, 'has "//", "http:", "https:" or a backslash in its CSS');
  if (/image-set\(|\bsrc\(/i.test(css)) report(file, "uses image-set() or src() in its CSS; use url()");
  const addresses = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]+))\s*\)|@import\s*(?:"([^"]*)"|'([^']*)')/gi;
  for (const match of css.matchAll(addresses)) {
    checkAddress(file, match.slice(1).find((value) => value !== undefined), true);
  }
}

function checkScript(file, script) {
  if (/https?:|["'`]\/\//i.test(script)) report(file, "names an address outside the site in its script");
}

function readTags(file, markup) {
  const tags = [];
  for (const [, name, rest, end] of markup.matchAll(TAG)) {
    if (!end || rest.includes("<")) report(file, `has a <${name}> tag with an open quote or a "<" inside it`);
    else if (/[^ \t\n\f\r/]/.test(rest.replace(ATTRIBUTE, "")))
      report(file, `has an <${name}> tag with stray quotes or signs in it`);
    const attributes = {};
    for (const [, key, double, single, bare] of rest.matchAll(ATTRIBUTE)) {
      attributes[key.toLowerCase()] ??= double ?? single ?? bare ?? "";
    }
    tags.push({ name: name.toLowerCase(), attributes });
  }
  return tags;
}

function checkTag(file, { name, attributes }) {
  if (name === "script" && !attributes.src) report(file, "contains an inline script");
  if (name === "iframe" && attributes.sandbox !== "allow-scripts")
    report(file, 'has an <iframe> whose sandbox is not exactly "allow-scripts"');
  if (name === "base") report(file, "has a <base>, which changes where every link goes");
  if (name === "style") report(file, "has a <style>, which the live site blocks");
  if (name === "meta" && "charset" in attributes && attributes.charset.toLowerCase() !== "utf-8")
    report(file, `declares another encoding than utf-8: ${attributes.charset}`);
  if ("http-equiv" in attributes)
    report(file, "has an http-equiv, which can redirect or change how the page loads");
  for (const [key, value] of Object.entries(attributes)) {
    // &amp; stands for a plain &, which hides nothing.
    if (!TEXT_ATTRIBUTES.includes(key) && /&(?!amp;)/.test(value))
      report(file, `has an encoded character in ${key} on <${name}>: ${value}`);
    if (/^on[a-z]/.test(key)) report(file, `contains a script: ${key} on <${name}>`);
    else if (key === "srcdoc") report(file, `has markup inside a srcdoc attribute on <${name}>`);
    else if (key === "style") report(file, `has a style attribute on <${name}>, which the live site blocks`);
    else if (key === "srcset" || key === "imagesrcset") {
      const parts = value.split(/[\s,]+/).filter((part) => part && !/^[\d.]+[wxh]$/.test(part));
      for (const address of parts) checkAddress(file, address, true);
    } else if (["src", "poster", "background"].includes(key) || (name === "object" && key === "data")) {
      checkAddress(file, value, true);
    } else if (key === "action" || key === "formaction") checkAddress(file, value, false);
    else if (key === "href" || key === "xlink:href") {
      const rels = (attributes.rel ?? "").toLowerCase().split(/[ \t\n\f\r]+/);
      const isLink =
        name === "a" || name === "area" || (name === "link" && rels.every((rel) => NAMING_RELS.includes(rel)));
      checkAddress(file, value, !isLink);
    } else if (/url\(/i.test(value)) checkCss(file, value); // Such as fill="url(...)" in an SVG.
  }
}

function checkMarkup(file, markup) {
  if (markup.includes("<!--")) report(file, "has a comment, which can hide markup from this check");
  if (/<!entity/i.test(markup)) report(file, "defines an <!ENTITY, which can hide markup from this check");
  if (/<!doctype(?:"[^"]*"|'[^']*'|[^"'>])*\[/i.test(markup))
    report(file, 'has a DOCTYPE with rules of its own in "[", which can hide markup from this check');
  if (/<script\b[^>]*>(?!<\/script>)/i.test(markup)) report(file, "has code inside a <script> tag");
  const tags = readTags(file, markup);
  for (const tag of tags) checkTag(file, tag);
  if (!file.endsWith(".html")) return;

  const hasMeta = (name) =>
    tags.some((tag) => tag.name === "meta" && tag.attributes.name?.toLowerCase() === name && tag.attributes.content?.trim());
  if (!tags.some((tag) => tag.name === "html" && tag.attributes.lang?.trim())) report(file, "has no lang on <html>");
  // Only the head counts: an inline SVG can have a <title> too.
  if (!/<title\b[^>]*>\s*[^\s<]/i.test(markup.split(/<\/head|<body/i)[0])) report(file, "has no title");
  if (!hasMeta("description")) report(file, "has no description");
  if (!hasMeta("viewport")) report(file, "has no viewport");
  const headings = tags.filter((tag) => tag.name === "h1").length;
  if (headings !== 1) report(file, `has ${headings} h1 headings, not exactly one`);
}

if (!lstatSync(root, { throwIfNoEntry: false })?.isDirectory()) {
  report(root, "is not a folder");
} else {
  walk("");
  for (const file of REQUIRED) if (!files.has(file)) report(file, "is missing");
  for (const file of files) {
    if (!TEXT_TYPES.includes(path.extname(file))) continue;
    const text = readText(file);
    if (text === undefined) continue;
    if (file.endsWith(".html") || file.endsWith(".svg")) checkMarkup(file, text);
    else if (file.endsWith(".css")) checkCss(file, text);
    else if (file.endsWith(".js")) checkScript(file, text);
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked ${files.size} files in ${root}: no problems.`);
}
