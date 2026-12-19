import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";
import { codeFrame } from "./src/lib/code-frame";
import { codeTheme } from "./src/lib/code-theme";

// Static site: every page is prerendered and served as files from
// Cloudflare Workers static assets (see wrangler.jsonc).
export default defineConfig({
  site: "https://mathanj.dev",
  output: "static",
  integrations: [mdx()],
  // Clean URLs without trailing slashes: /about, not /about/.
  trailingSlash: "never",
  build: {
    format: "file",
  },
  markdown: {
    // Code is highlighted at build time in both colour schemes. With no
    // default colour, Shiki writes --shiki-light/--shiki-dark on each token
    // and styles/code.css picks one with light-dark(), so the theme toggle
    // switches code colours without any script.
    shikiConfig: {
      themes: { light: codeTheme("light"), dark: codeTheme("dark") },
      defaultColor: false,
      transformers: [codeFrame()],
    },
  },
});
