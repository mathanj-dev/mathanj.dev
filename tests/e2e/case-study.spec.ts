import { expect, test } from "@playwright/test";
import { caseStudySections } from "../../src/lib/case-study";
import { routes } from "./routes";

/**
 * Case study template: every case study page in the build has the fixed
 * sections, a labelled diagram and a working table of contents. Drafts are
 * built here because CI builds in preview mode.
 */
const caseStudies = routes.filter((r) => r.startsWith("/work/"));

test("the build has case studies to check", () => {
  expect(caseStudies.length).toBeGreaterThan(0);
});

for (const route of caseStudies) {
  test(`case study structure: ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);

    await expect(page.locator("h1")).toHaveCount(1);
    const h2s = await page.locator(".prose h2").allTextContents();
    expect(h2s.map((t) => t.replace(/’/g, "'"))).toEqual([
      ...caseStudySections,
    ]);

    const diagram = page.locator(".diagram--band svg[role='img']:visible");
    await expect(diagram).toHaveCount(1);
    expect(await diagram.getAttribute("aria-label")).toBeTruthy();

    const toc = page.getByRole("navigation", { name: "On this page" });
    await expect(toc.getByRole("link")).toHaveCount(caseStudySections.length);
  });
}

test("the table of contents follows the section being read", async ({
  page,
}) => {
  const route = caseStudies[0] ?? "";
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(route);
  const toc = page.getByRole("navigation", { name: "On this page" });
  await expect(toc.getByRole("link", { name: "Overview" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  await toc.getByRole("link", { name: "Outcome" }).click();
  await expect(toc.getByRole("link", { name: "Outcome" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(toc.locator("[aria-current]")).toHaveCount(1);
});

test("phones get the stacked diagram and no table of contents", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(caseStudies[0] ?? "");
  await expect(page.locator(".diagram__svg--tall")).toBeVisible();
  await expect(page.locator(".diagram__svg--wide")).toBeHidden();
  await expect(
    page.getByRole("navigation", { name: "On this page" }),
  ).toBeHidden();
});

test("the work index links to every case study", async ({ page }) => {
  await page.goto("/work");
  for (const route of caseStudies) {
    await expect(page.locator(`a[href="${route}"]`)).toHaveCount(1);
  }
});
