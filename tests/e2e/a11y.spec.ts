import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { missingRoute, routes } from "./routes";

/**
 * axe on every page, in both themes, at phone and desktop width.
 * Fails on any serious or critical issue (Phase 3 quality gate).
 */
const themes = ["light", "dark"] as const;
const viewports = [
  { name: "phone", width: 360, height: 780 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

for (const route of [...routes, missingRoute]) {
  for (const theme of themes) {
    for (const viewport of viewports) {
      test(`axe: ${route} (${theme}, ${viewport.name})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.setViewportSize(viewport);
        await page.goto(route);

        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();

        const blocking = results.violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical",
        );
        expect(
          blocking.map((v) => ({
            id: v.id,
            impact: v.impact,
            targets: v.nodes.map((n) => n.target.join(" ")),
          })),
        ).toEqual([]);
      });
    }
  }
}
