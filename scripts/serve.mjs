// Serves the built site the way Cloudflare does, with the headers that
// .github/workflows/deploy.yml publishes, so that what is tested is what is
// published.
//
//   node scripts/serve.mjs [folder]
//
// The folder is dist/ unless another is named. The address is
// http://localhost:4330/.

import { readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const PORT = 4330;
const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

const repository = path.join(import.meta.dirname, "..");
const root = path.resolve(process.argv[2] ?? path.join(repository, "dist"));
const rules = readHeaderRules();

// Returns [{ pattern, headers: [[name, value]] }] from the text the deploy job
// writes to _headers.
function readHeaderRules() {
  const workflow = readFileSync(path.join(repository, ".github/workflows/deploy.yml"), "utf8");
  const block = workflow.match(/cat > site\/_headers <<'END'\r?\n([\s\S]*?)\r?\n\s*END\r?\n/);
  if (!block) throw new Error("deploy.yml no longer writes site/_headers in the way this script reads");
  const found = [];
  for (const line of block[1].split(/\r?\n/).map((text) => text.trim())) {
    if (line.startsWith("/")) found.push({ pattern: line, headers: [] });
    else found.at(-1).headers.push(line.split(/:\s*(.*)/s).slice(0, 2));
  }
  // Cloudflare applies them in this order.
  return found.sort((a, b) => (a.pattern < b.pattern ? -1 : 1));
}

const matches = (pattern, pathname) =>
  pattern.endsWith("*") ? pathname.startsWith(pattern.slice(0, -1)) : pathname === pattern;

const isFile = (file) => statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  for (const rule of rules) {
    if (!matches(rule.pattern, pathname)) continue;
    for (const [name, value] of rule.headers) {
      // Like Cloudflare, joins the values when two rules set the same header.
      const earlier = response.getHeader(name);
      response.setHeader(name, earlier ? `${earlier}, ${value}` : value);
    }
  }

  const file = path.join(root, pathname);
  const inside = file.startsWith(root);
  if (inside && !pathname.endsWith("/") && isFile(path.join(file, "index.html"))) {
    return response.writeHead(307, { Location: `${pathname}/` }).end();
  }
  const found = inside && [path.join(file, "index.html"), file, `${file}.html`].find(isFile);
  const served = found || path.join(root, "404.html");
  response.setHeader("Content-Type", TYPES[path.extname(served)] ?? "application/octet-stream");
  response.writeHead(found ? 200 : 404).end(readFileSync(served));
}).listen(PORT, "localhost", () => console.log(`Serving ${root} at http://localhost:${PORT}/`));
