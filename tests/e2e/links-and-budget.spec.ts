import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { missingRoute, routes } from "./routes";

test("every internal link resolves", async ({ page, request }) => {
  const targets = new Set<string>();
  for (const route of [...routes, missingRoute]) {
    await page.goto(route);
    const hrefs = await page.$$eval("a[href]", (links) =>
      links.map((a) => a.getAttribute("href") ?? ""),
    );
    for (const href of hrefs) {
      if (href.startsWith("/") && !href.startsWith("//")) {
        targets.add(href.split("#")[0] || "/");
      }
    }
  }

  const broken: string[] = [];
  for (const target of targets) {
    const response = await request.get(target);
    if (response.status() !== 200)
      broken.push(`${target} → ${response.status()}`);
  }
  expect(broken).toEqual([]);
});

/** Phase 3 budget: home page JavaScript under 100 KB gzipped. */
test("home page JavaScript stays under budget", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const inline = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => m[1] ?? "",
  );
  const external = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) =>
    readFileSync(join("dist", m[1] ?? ""), "utf8"),
  );
  const gzipped = gzipSync([...inline, ...external].join("\n")).byteLength;
  console.log(`Home page JS: ${(gzipped / 1024).toFixed(1)} KB gzipped`);
  expect(gzipped).toBeLessThan(100 * 1024);
});
