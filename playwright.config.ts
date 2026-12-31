import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  forbidOnly: true,
  use: {
    baseURL: "http://localhost:4330",
    // The Chrome that is already installed, so no browser is downloaded.
    channel: "chrome",
  },
  projects: [
    { name: "computer", use: { viewport: { width: 1440, height: 1000 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: { command: "node scripts/serve.mjs", url: "http://localhost:4330/" },
});
