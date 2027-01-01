// The built files, and what the site check refuses. Needs a build first.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

const repository = path.join(import.meta.dirname, "..");
const dist = path.join(repository, "dist");

test("the holding page's files are published unchanged", () => {
  const site = path.join(repository, "site");
  const files = readdirSync(site);
  assert.deepEqual(readdirSync(dist).sort(), [...files, "preview"].sort());
  for (const file of files) {
    assert.deepEqual(readFileSync(path.join(dist, file)), readFileSync(path.join(site, file)), file);
  }
});

test("the license of MiniSearch, which visitors download, is published with the site", () => {
  const read = (file) => readFileSync(path.join(repository, file), "utf8").replace(/\r/g, "").trim();
  assert.ok(read("dist/preview/licenses.txt").includes(read("node_modules/minisearch/LICENSE.txt")));
});

// Runs the site check on a copy of dist/ after `change` has edited it.
function check(change) {
  const copy = mkdtempSync(path.join(tmpdir(), "site-"));
  try {
    cpSync(dist, copy, { recursive: true });
    change({
      write: (file, content) => writeFileSync(path.join(copy, file), content),
      addToPage: (markup) => {
        const page = path.join(copy, "preview/index.html");
        writeFileSync(page, readFileSync(page, "utf8").replace("</main>", () => `${markup}</main>`));
      },
    });
    return spawnSync(process.execPath, ["scripts/check-site.mjs", copy], { cwd: repository, encoding: "utf8" });
  } finally {
    rmSync(copy, { recursive: true });
  }
}

test("the site check accepts a script and a frame of this site", () => {
  const { status, stderr } = check(({ write, addToPage }) => {
    write("preview/own.js", "document.title;");
    addToPage('<script src="/preview/own.js"></script>');
    addToPage('<iframe sandbox="allow-scripts" src="/preview/examples/skeleton/"></iframe>');
  });
  assert.equal(stderr, "");
  assert.equal(status, 0);
});

test("the site check accepts an encoded & in an address and other encoded characters in text", () => {
  const { status, stderr } = check(({ addToPage }) => {
    addToPage('<a href="https://example.com/?a=1&amp;b=2" title="&quot;x&quot;">x</a>');
  });
  assert.equal(stderr, "");
  assert.equal(status, 0);
});

const page = "preview/index.html";
const refused = [
  ["an inline script", "<script>alert(1)</script>", "contains an inline script"],
  ["an inline module", '<script type="module">alert(1)</script>', "contains an inline script"],
  [
    "code inside a script tag that has an address",
    '<script src="/preview/examples/skeleton/script.js">alert(1)</script>',
    "has code inside a <script> tag",
  ],
  ["an event handler", '<img src="/favicon.svg" alt="" onload="alert(1)">', "contains a script: onload on <img>"],
  ["a javascript: link", '<a href="javascript:alert(1)">x</a>', "contains a script: javascript:alert(1)"],
  ["an inline style", "<style>p{color:red}</style>", "has a <style>, which the live site blocks"],
  ["a style attribute", '<p style="color:red">x</p>', "has a style attribute on <p>, which the live site blocks"],
  [
    "a frame with more permissions",
    '<iframe sandbox="allow-scripts allow-same-origin" src="/preview/examples/skeleton/"></iframe>',
    'has an <iframe> whose sandbox is not exactly "allow-scripts"',
  ],
  [
    "a frame without a sandbox",
    '<iframe src="/preview/examples/skeleton/"></iframe>',
    'has an <iframe> whose sandbox is not exactly "allow-scripts"',
  ],
  [
    "markup inside a frame's attribute",
    '<iframe sandbox="allow-scripts" srcdoc="x"></iframe>',
    "has markup inside a srcdoc attribute on <iframe>",
  ],
  [
    "an encoded instruction to the browser",
    '<meta http-equiv="&#114;efresh" content="0;url=https://example.com/">',
    "has an http-equiv, which can redirect or change how the page loads",
  ],
  [
    "an instruction to the browser",
    '<meta http-equiv="Content-Language" content="en">',
    "has an http-equiv, which can redirect or change how the page loads",
  ],
  [
    "an encoded address",
    '<script src="&sol;&sol;evil.example/a.js"></script>',
    "has an encoded character in src on <script>: &sol;&sol;evil.example/a.js",
  ],
  [
    "an encoded character without its semicolon",
    '<a href="java&#115cript:alert(1)">x</a>',
    "has an encoded character in href on <a>: java&#115cript:alert(1)",
  ],
  [
    "an event handler after a non-breaking space",
    '<img src="/favicon.svg" alt=\u00a0 onload=alert(1)>',
    "contains a script: onload on <img>",
  ],
  [
    "a first sandbox hidden by a non-breaking space",
    '<iframe data-x=\u00a0 sandbox=allow-same-origin sandbox="allow-scripts" src="/preview/"></iframe>',
    'has an <iframe> whose sandbox is not exactly "allow-scripts"',
  ],
  [
    "a sandbox with a non-breaking space in it",
    '<iframe sandbox="allow-scripts\u00a0" src="/preview/"></iframe>',
    'has an <iframe> whose sandbox is not exactly "allow-scripts"',
  ],
  ["an entity in a page", '<!entity x "y">', "defines an <!ENTITY, which can hide markup from this check"],
  ["a page in another encoding", '<meta charset="utf-7">', "declares another encoding than utf-8: utf-7"],
  ["a tag it cannot read", '<img src="/favicon.svg" alt=a"b" title=x>', "has an <img> tag with stray quotes or signs in it"],
  ...[
    ["script", '<script src="https://example.com/a.js"></script>', "https://example.com/a.js"],
    ["script without its scheme", '<script src="//example.com/a.js"></script>', "//example.com/a.js"],
    ["script written as data", '<script src="data:text/javascript,alert(1)"></script>', "data:text/javascript,alert(1)"],
    ["stylesheet", '<link rel="stylesheet" href="https://example.com/a.css">', "https://example.com/a.css"],
    ["image", '<img src="https://example.com/a.png" alt="">', "https://example.com/a.png"],
    [
      "frame",
      '<iframe sandbox="allow-scripts" src="https://example.com/"></iframe>',
      "https://example.com/",
    ],
  ].map(([what, markup, address]) => [
    `another site's ${what}`,
    markup,
    `loads something from outside the site: ${address}`,
  ]),
];

for (const [what, markup, problem] of refused) {
  test(`the site check refuses ${what}`, () => {
    const { status, stderr } = check(({ addToPage }) => addToPage(markup));
    assert.equal(status, 1);
    assert.ok(stderr.split(/\r?\n/).includes(`${page}: ${problem}`), stderr);
  });
}

const svg = (doctype) => `${doctype}<svg xmlns="http://www.w3.org/2000/svg">&x;</svg>`;
const refusedFiles = [
  [
    "preview/entity.svg",
    svg(`<!DOCTYPE svg [<!ENTITY x "&#60;script href='/a.js'/&#62;">]>`),
    "defines an <!ENTITY, which can hide markup from this check",
  ],
  [
    "preview/subset.svg",
    svg('<!doctype svg SYSTEM "a>b" [<!ATTLIST svg onload CDATA "alert(1)">]>'),
    'has a DOCTYPE with rules of its own in "[", which can hide markup from this check',
  ],
  ["_worker.js", "", "is a Cloudflare control file"],
  ["_headers", "", "is a Cloudflare control file"],
  ["_redirects", "", "is a Cloudflare control file"],
  ["_routes.json", "", "is a Cloudflare control file"],
  ["preview/_headers", "", "is a Cloudflare control file"],
  ["preview/other.js", 'import("https://example.com/a.js")', "names an address outside the site in its script"],
  ["preview/other.js", "import('//example.com/a.js')", "names an address outside the site in its script"],
  [
    "preview/other.css",
    "p { background: url(https://example.com/a.png) }",
    "loads something from outside the site: https://example.com/a.png",
  ],
];

for (const [file, content, problem] of refusedFiles) {
  test(`the site check refuses ${file}${content && ` with ${content}`}`, () => {
    const { status, stderr } = check(({ write }) => write(file, content));
    assert.equal(status, 1);
    assert.ok(stderr.split(/\r?\n/).includes(`${file}: ${problem}`), stderr);
  });
}

const script = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
const encodings = [
  ["a UTF-16 SVG with a script", "a.svg", Buffer.from(`\ufeff${script}`, "utf16le"), "is not valid UTF-8"],
  ["UTF-16 without its mark", "a.svg", Buffer.from(script, "utf16le"), "contains a zero byte"],
  [
    "an XML declaration that names another encoding",
    "a.svg",
    `<?xml version="1.0" encoding="UTF-7"?><svg xmlns="http://www.w3.org/2000/svg"></svg>`,
    "declares another encoding than utf-8: UTF-7",
  ],
  ...[".html", ".css", ".js", ".txt", ".xml"].map((type) => [
    `a ${type} file that is not UTF-8`,
    `a${type}`,
    Buffer.from([0x61, 0xff]),
    "is not valid UTF-8",
  ]),
];

for (const [what, file, content, problem] of encodings) {
  test(`the site check refuses ${what}`, () => {
    const { status, stderr } = check(({ write }) => write(`preview/${file}`, content));
    assert.equal(status, 1);
    assert.ok(stderr.split(/\r?\n/).includes(`preview/${file}: ${problem}`), stderr);
  });
}

test("the site check accepts an XML declaration that names UTF-8", () => {
  const { status, stderr } = check(({ write }) =>
    write("preview/a.svg", '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg"></svg>'),
  );
  assert.equal(stderr, "");
  assert.equal(status, 0);
});
