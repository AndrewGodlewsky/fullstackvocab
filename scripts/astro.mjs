// Runs an Astro command with its telemetry off.
//
//   node scripts/astro.mjs <command>
//
// The setting lasts only for this process, so nothing on the computer changes.

process.env.ASTRO_TELEMETRY_DISABLED = "1";
await import(new URL("bin/astro.mjs", import.meta.resolve("astro/package.json")).href);
