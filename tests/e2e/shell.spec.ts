import { expect, test, type Page } from "@playwright/test";
import { missingRoute } from "./routes";

test.describe("skip link", () => {
  test("is the first tab stop and moves focus to main", async ({ page }) => {
    await page.goto("/about");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });
});

test.describe("navigation", () => {
  test("marks the current page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/experience");
    const primary = page.getByRole("navigation", { name: "Primary" });
    await expect(
      primary.getByRole("link", { name: "Experience" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(primary.locator("[aria-current]")).toHaveCount(1);
  });

  test("shows the full name on desktop and the short brand on phones", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const brand = page.locator(".site-header a.brand");
    await expect(brand).toHaveAccessibleName("Mathankumar Jayachandran");
    await page.setViewportSize({ width: 360, height: 780 });
    await expect(brand).toHaveAccessibleName("mathanj.dev");
  });

  test("keeps Resume visible at every width", async ({ page }) => {
    await page.goto("/");
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(
        page.locator(".site-header").getByRole("link", { name: "Resume" }),
      ).toBeVisible();
    }
  });
});

/**
 * The browser maps popovertarget to aria-expanded natively, without an
 * attribute in the DOM, so read it from Chromium's accessibility tree.
 */
async function menuExpanded(page: Page): Promise<boolean | undefined> {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  const button = nodes.find(
    (n) => n.role?.value === "button" && n.name?.value === "Menu",
  );
  const expanded = button?.properties?.find((p) => p.name === "expanded");
  return expanded?.value.value as boolean | undefined;
}

test.describe("phone menu", () => {
  test.use({ viewport: { width: 360, height: 780 } });

  test("opens from the keyboard, lists every page and closes on Escape", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("navigation", { name: "Primary" }),
    ).toBeHidden();
    const menuButton = page.getByRole("button", { name: "Menu" });
    await menuButton.focus();
    await page.keyboard.press("Enter");

    const menu = page.getByRole("navigation", { name: "Menu" });
    await expect(menu).toBeVisible();
    expect(await menuExpanded(page)).toBe(true);
    for (const name of ["Work", "Writing", "About", "Experience", "Contact"]) {
      await expect(menu.getByRole("link", { name })).toBeVisible();
    }

    // The next tab stop after the menu button is inside the sheet.
    await page.keyboard.press("Tab");
    await expect(menu.getByRole("link", { name: "Work" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    expect(await menuExpanded(page)).toBe(false);
    await expect(menuButton).toBeFocused();
  });

  test("closes with its Close button", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("navigation", { name: "Menu" })).toBeHidden();
  });

  test("works with JavaScript off", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 360, height: 780 },
    });
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("navigation", { name: "Menu" })).toBeVisible();
    await context.close();
  });
});

test.describe("theme", () => {
  const bg = (page: Page) =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  // Polled, because the theme change cross-fades over 200ms.
  const light = "rgb(255, 255, 255)";
  const dark = "rgb(11, 11, 12)";

  test("follows the OS by default", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect.poll(() => bg(page)).toBe(dark);
    await page.emulateMedia({ colorScheme: "light" });
    await expect.poll(() => bg(page)).toBe(light);
  });

  test("cycles system, light, dark and persists across pages", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const toggle = page.locator("[data-theme-toggle]");
    await expect(toggle).toHaveAccessibleName(/Colour theme: System/);

    await toggle.click();
    await expect(toggle).toHaveAccessibleName(/Colour theme: Light/);
    await toggle.click();
    await expect(toggle).toHaveAccessibleName(/Colour theme: Dark/);
    await expect.poll(() => bg(page)).toBe(dark);

    await page.goto("/about");
    await expect.poll(() => bg(page)).toBe(dark);
    await expect(toggle).toHaveAccessibleName(/Colour theme: Dark/);

    await toggle.click();
    await expect(toggle).toHaveAccessibleName(/Colour theme: System/);
    await expect.poll(() => bg(page)).toBe(light);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(null);
  });

  test("applies a saved dark theme before first paint", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    // Record the theme at the first moment <body> exists, before any
    // module script or paint, to prove there is no white flash.
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        if (document.body) {
          observer.disconnect();
          (window as unknown as { firstTheme?: string }).firstTheme =
            document.documentElement.dataset["theme"] ?? "none";
        }
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    await page.goto("/");
    expect(
      await page.evaluate(
        () => (window as unknown as { firstTheme?: string }).firstTheme,
      ),
    ).toBe("dark");
  });

  test("is hidden when JavaScript is off", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("[data-theme-toggle]")).toBeHidden();
    await context.close();
  });
});

test.describe("footer", () => {
  test("assembles the email link in the browser only", async ({
    page,
    request,
  }) => {
    const html = await (await request.get("/")).text();
    expect(html).not.toContain("hello@mathanj.dev");

    await page.goto("/");
    const email = page
      .getByRole("contentinfo")
      .getByRole("link", { name: "Email" });
    await expect(email).toHaveAttribute("href", "mailto:hello@mathanj.dev");
  });

  test("opens external links safely", async ({ page }) => {
    await page.goto("/");
    const github = page
      .getByRole("contentinfo")
      .getByRole("link", { name: /GitHub/ });
    await expect(github).toHaveAttribute("rel", /noopener/);
    await expect(github).toHaveAttribute("rel", /noreferrer/);
  });
});

test.describe("404 page", () => {
  test("answers unknown paths with status 404 and a way home", async ({
    page,
  }) => {
    const response = await page.goto(missingRoute);
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Go to the home page" }).click();
    await expect(page).toHaveURL("/");
  });
});
