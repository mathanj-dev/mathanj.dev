import { readdirSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * Every page in the built site, as a URL path. Read from dist/ so a new page
 * is tested the moment it exists. 404.html is left out: it is reached through
 * an unknown path, which tests/e2e/shell.spec.ts covers.
 */
const distDir = join(import.meta.dirname, "..", "..", "dist");

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

export const routes: string[] = htmlFiles(distDir)
  .map((file) => `/${relative(distDir, file).replace(/\\/g, "/")}`)
  .filter((path) => path !== "/404.html")
  .map((path) => path.replace(/(index)?\.html$/, "").replace(/(.)\/$/, "$1"))
  .sort();

if (routes.length === 0) {
  throw new Error("No pages found in dist/. Run `npm run build` first.");
}

/** A path that never exists, to exercise the 404 page. */
export const missingRoute = "/this-page-does-not-exist";

/** The four widths from the Phase 2 spec. */
export const widths = [360, 768, 1024, 1440] as const;
