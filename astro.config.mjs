import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://fullstackvocab.com",
  base: "/preview",
  outDir: "./dist/preview",
  trailingSlash: "always",
  // The live site blocks inline styles and scripts, so every one is a file.
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
