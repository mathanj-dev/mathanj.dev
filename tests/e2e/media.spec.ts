import { expect, test } from "@playwright/test";
import { routes } from "./routes";

/**
 * Images and motion: the portrait, per-page share images, the diagram
 * draw-in and its reduced-motion opt-out.
 */

/** Width and height from a PNG's IHDR chunk. */
function pngSize(buf: Buffer): { width: number; height: number } {
  expect(buf.subarray(1, 4).toString("latin1")).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test("every page has its own 1200×630 share image", async ({
  page,
  request,
}) => {
  const problems: string[] = [];
  for (const route of routes) {
    await page.goto(route);
    const content = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    const expected = `/og${route === "/" ? "/index" : route}.png`;
    const path = content ? new URL(content).pathname : "";
    if (path !== expected) {
      problems.push(`${route}: og:image ${content} (expected ${expected})`);
      continue;
    }
    for (const name of ["og:title", "og:description", "og:url"]) {
      const value = await page
        .locator(`meta[property="${name}"]`)
        .getAttribute("content");
      if (!value) problems.push(`${route}: no ${name}`);
    }
    const response = await request.get(path);
    if (response.status() !== 200) {
      problems.push(`${route}: ${path} → ${response.status()}`);
      continue;
    }
    const { width, height } = pngSize(await response.body());
    if (width !== 1200 || height !== 630) {
      problems.push(`${route}: share image is ${width}×${height}`);
    }
  }
  expect(problems).toEqual([]);
});

for (const route of ["/", "/about"]) {
  test(`portrait loads as AVIF/WebP at its set size: ${route}`, async ({
    page,
  }) => {
    await page.goto(route);
    const picture = page.locator(".portrait picture");
    await expect(picture.locator('source[type="image/avif"]')).toHaveCount(1);
    await expect(picture.locator('source[type="image/webp"]')).toHaveCount(1);

    const img = picture.locator("img");
    await expect(img).toHaveAttribute("alt", /Mathankumar Jayachandran/);
    // Explicit size, so the layout does not shift when the photo arrives.
    await expect(img).toHaveAttribute("width", /\d+/);
    await expect(img).toHaveAttribute("height", /\d+/);
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
    const src = await img.evaluate((el: HTMLImageElement) => el.currentSrc);
    expect(src).toMatch(/\.(avif|webp)$/);
  });
}

/** Whether a matching @media block holds the @view-transition rule. */
function hasCrossFade(): boolean {
  return [...document.styleSheets].some((sheet) =>
    [...sheet.cssRules].some(
      (rule) =>
        rule instanceof CSSMediaRule &&
        matchMedia(rule.media.mediaText).matches &&
        rule.cssText.includes("@view-transition"),
    ),
  );
}

const caseStudy = routes.find((r) => r.startsWith("/work/")) ?? "";

test("diagram lines draw in once the diagram is in view", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(caseStudy);

  const band = page.locator(".diagram--band");
  expect(await page.evaluate(hasCrossFade)).toBe(true);
  await expect(band).toHaveAttribute("data-draw", "drawing");
  const line = band.locator("svg:visible .dg-arrow path").last();
  await expect
    .poll(() => line.evaluate((el) => getComputedStyle(el).strokeDashoffset))
    .toMatch(/^0(px)?$/);
  await expect
    .poll(() =>
      band
        .locator("svg:visible .dg-arrow polygon")
        .last()
        .evaluate((el) => getComputedStyle(el).opacity),
    )
    .toBe("1");
});

test("reduced motion: diagrams are drawn complete, no page transition", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(caseStudy);

  const band = page.locator(".diagram--band");
  await expect(band).not.toHaveAttribute("data-draw");
  const line = band.locator("svg:visible .dg-arrow path").first();
  expect(
    await line.evaluate((el) => getComputedStyle(el).strokeDasharray),
  ).toBe("none");

  const crossFade = await page.evaluate(hasCrossFade);
  expect(crossFade).toBe(false);
});
