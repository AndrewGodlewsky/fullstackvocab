// Runs every check, as GitHub does before publishing: builds the site, then
// checks the built files, the types, the rules and the pages in a browser.
//
//   node scripts/check.mjs

import { spawn } from "node:child_process";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");

// Output is held back until a check ends, so checks running together do not mix.
function run(name, ...args) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(process.execPath, args, { cwd: root });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("close", (code) => {
      const result = code === 0 ? "passed" : "FAILED";
      console.log(`\n=== ${name}: ${result} in ${((Date.now() - start) / 1000).toFixed(1)} s\n${output.trim()}`);
      resolve(code === 0);
    });
  });
}

const passed =
  (await run("Build", "scripts/build.mjs")) &&
  (
    await Promise.all([
      run("Built files", "scripts/check-site.mjs"),
      run("Types", "scripts/astro.mjs", "check"),
      run("Rules", "--test", "tests/*.test.mjs"),
      run("Pages in a browser", "node_modules/@playwright/test/cli.js", "test"),
    ])
  ).every(Boolean);

console.log(passed ? "\nEvery check passed." : "\nAt least one check failed.");
process.exitCode = passed ? 0 : 1;
