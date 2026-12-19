/**
 * Checks a production build (in dist-production/) for draft content.
 *
 * Run by `npm run check:production`, which first builds the site with
 * SITE_ENV=production. That build already fails on any content slot or
 * unconfirmed fact; this script makes sure every entry marked
 * `draft: true` is missing from the pages, the RSS feed and every link.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const outDir = "dist-production";
const collections = [
  { dir: "src/content/work", route: "/work" },
  { dir: "src/content/posts", route: "/writing" },
];

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

const drafts = collections.flatMap(({ dir, route }) =>
  readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .filter((file) => {
      const frontmatter = readFileSync(join(dir, file), "utf8").split(
        /^---$/m,
      )[1];
      return /^draft:\s*true\s*$/m.test(frontmatter ?? "");
    })
    .map((file) => `${route}/${file.replace(/\.mdx$/, "")}`),
);

const pages = htmlFiles(outDir).map((file) => ({
  file,
  html: readFileSync(file, "utf8"),
}));
const feed = readFileSync(join(outDir, "rss.xml"), "utf8");

const problems: string[] = [];
for (const draft of drafts) {
  if (existsSync(join(outDir, `${draft}.html`))) {
    problems.push(`${draft}: draft page was built`);
  }
  if (feed.includes(`${draft}<`)) {
    problems.push(`${draft}: draft is in rss.xml`);
  }
  for (const { file, html } of pages) {
    if (html.includes(`href="${draft}"`)) {
      problems.push(`${draft}: linked from ${file}`);
    }
  }
}
for (const { file, html } of pages) {
  if (html.includes("Draft: visible in previews only")) {
    problems.push(`${file}: shows a draft notice`);
  }
}

if (problems.length > 0) {
  console.error(
    `Production build contains draft content:\n  ${problems.join("\n  ")}`,
  );
  process.exit(1);
}
console.log(
  `Production build is clean: ${pages.length} pages, ${drafts.length} draft(s) left out.`,
);
