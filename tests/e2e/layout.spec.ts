import { expect, test } from "@playwright/test";
import { missingRoute, routes, widths } from "./routes";

/**
 * No page may scroll sideways, or hide content past the right edge, at any
 * of the four spec widths. body has overflow-x: clip, so the page itself
 * never scrolls; the real check is that no visible element sticks out.
 * Content inside its own scroll box (wide figures, code) is allowed to.
 */
for (const route of [...routes, missingRoute]) {
  for (const width of widths) {
    test(`fits the viewport: ${route} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);

      const offenders = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth + 1;
        const inScrollBox = (el: Element): boolean => {
          for (let p = el.parentElement; p; p = p.parentElement) {
            const { overflowX } = getComputedStyle(p);
            if (overflowX === "auto" || overflowX === "scroll") return true;
          }
          return false;
        };
        return [...document.body.querySelectorAll("*")]
          .filter((el) => el.checkVisibility() && !inScrollBox(el))
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return rect.width > 1 && rect.right > limit;
          })
          .map((el) => el.outerHTML.slice(0, 120));
      });

      expect(offenders).toEqual([]);
    });
  }
}
