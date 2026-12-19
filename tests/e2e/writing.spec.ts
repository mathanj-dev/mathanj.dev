import { expect, test } from "@playwright/test";
import { codePalettes, contrastRatio } from "../../src/lib/code-theme";
import { routes } from "./routes";

/**
 * Blog: index, post layout, tag pages, code blocks and the RSS feed. CI
 * builds in preview mode, so the draft sample post is here to test against;
 * `npm run check:production` makes sure it never ships.
 */
const posts = routes.filter(
  (r) => r.startsWith("/writing/") && !r.startsWith("/writing/tag/"),
);
const tagPages = routes.filter((r) => r.startsWith("/writing/tag/"));
const postWithCode = "/writing/post-template-sample";

test("the build has posts and tag pages to check", () => {
  expect(posts.length).toBeGreaterThan(0);
  expect(tagPages.length).toBeGreaterThan(0);
});

for (const route of posts) {
  test(`post structure: ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("list", { name: "Tags" })).toBeVisible();
    const time = page.locator(".post-meta time").first();
    await expect(time).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
    await expect(page.locator(".post-meta")).toContainText(/\d+ min read/);
    await expect(
      page.getByRole("complementary", { name: "About the author" }),
    ).toBeVisible();
  });
}

test("the writing index links to every post and tag page", async ({ page }) => {
  await page.goto("/writing");
  for (const route of posts) {
    await expect(page.locator(`.post-list a[href="${route}"]`)).toHaveCount(1);
  }
  const topics = page.getByRole("list", { name: "Topics" });
  for (const route of tagPages) {
    await expect(topics.locator(`a[href="${route}"]`)).toHaveCount(1);
  }
  await expect(page.locator(".year").first()).toHaveText(/^\d{4}$/);
});

test("every tag page lists only posts with that tag", async ({ page }) => {
  for (const route of tagPages) {
    await page.goto(route);
    const items = page.locator(".post-list .item");
    expect(await items.count()).toBeGreaterThan(0);
    for (const item of await items.all()) {
      await expect(item.locator(`a[href="${route}"]`)).toHaveCount(1);
    }
  }
});

test("the RSS feed lists every post and is advertised", async ({
  page,
  request,
}) => {
  const response = await request.get("/rss.xml");
  expect(response.status()).toBe(200);
  const feed = await response.text();
  expect(feed).toContain("<rss");
  for (const route of posts) {
    expect(feed).toContain(`<link>https://mathanj.dev${route}</link>`);
  }
  await page.goto("/");
  await expect(
    page.locator('head link[rel="alternate"][type="application/rss+xml"]'),
  ).toHaveAttribute("href", "/rss.xml");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "RSS" }),
  ).toHaveAttribute("href", "/rss.xml");
});

test.describe("code blocks", () => {
  test("have a label and a working copy button", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(postWithCode);
    const block = page.locator("[data-code]").first();
    await expect(block.locator("figcaption")).toHaveText(
      "AuditEntry.java · illustrative",
    );
    const copy = block.locator("[data-copy]");
    await expect(copy).toBeVisible();
    await expect(copy).toHaveAccessibleName(
      "Copy code: AuditEntry.java · illustrative",
    );
    await copy.click();
    await expect(page.getByRole("status")).toHaveText(
      "Code copied to the clipboard.",
    );
    await expect(copy).toHaveAccessibleName(/^Copied/);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("public record AuditEntry");
  });

  test("without a title, show the language", async ({ page }) => {
    await page.goto(postWithCode);
    await expect(
      page.locator('[data-code]:has(pre[data-language="sql"]) figcaption'),
    ).toHaveText("SQL");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`every token passes AA contrast (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(postWithCode);
      const pairs = await page.$$eval(".astro-code span", (spans) =>
        spans
          .filter((s) => s.children.length === 0 && s.textContent?.trim())
          .map((s) => {
            const bg = s.closest(".code");
            const hex = (c: string) =>
              `#${(c.match(/\d+/g) ?? [])
                .slice(0, 3)
                .map((n) => Number(n).toString(16).padStart(2, "0"))
                .join("")}`;
            return {
              text: s.textContent ?? "",
              fg: hex(getComputedStyle(s).color),
              bg: hex(bg ? getComputedStyle(bg).backgroundColor : ""),
            };
          }),
      );
      expect(pairs.length).toBeGreaterThan(50);
      expect(new Set(pairs.map((p) => p.bg))).toEqual(
        new Set([codePalettes[theme].background]),
      );
      const failing = pairs.filter((p) => contrastRatio(p.fg, p.bg) < 4.5);
      expect(failing).toEqual([]);
      // Comments use the theme's muted colour, as in the spec.
      const comment = pairs.find((p) => p.text.startsWith("// A record"));
      expect(comment?.fg).toBe(codePalettes[theme].comment);
    });
  }
});

test("every palette colour passes AA on the code background", () => {
  for (const palette of Object.values(codePalettes)) {
    const { background, ...colours } = palette;
    for (const [role, colour] of Object.entries(colours)) {
      expect(
        contrastRatio(colour, background),
        `${role} ${colour} on ${background}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});
