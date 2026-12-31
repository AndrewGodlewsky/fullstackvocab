// Builds everything that is published into dist/: the holding page from site/,
// unchanged, at the root and the new site in preview/.
//
//   node scripts/build.mjs

import { spawnSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");

rmSync(path.join(root, "dist"), { recursive: true, force: true });
cpSync(path.join(root, "site"), path.join(root, "dist"), { recursive: true });
const { status } = spawnSync(process.execPath, ["scripts/astro.mjs", "build"], { cwd: root, stdio: "inherit" });
process.exitCode = status ?? 1;
