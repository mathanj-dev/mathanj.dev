import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";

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
});
