import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks against the built site (`npm run build` first).
 * `astro preview` serves dist/ the way Cloudflare does for our purposes:
 * clean URLs and 404.html for unknown paths.
 *
 * PLAYWRIGHT_CHROMIUM_PATH lets a machine with its own Chromium skip
 * `playwright install`; CI installs the matching browser instead.
 */
const port = 4321;
const executablePath = process.env["PLAYWRIGHT_CHROMIUM_PATH"];

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"]
    ? [["list"], ["html", { open: "never" }]]
    : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "off",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(executablePath ? { launchOptions: { executablePath } } : {}),
      },
    },
  ],
  webServer: {
    command: `npx astro preview --port ${port} --ignore-lock`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env["CI"],
    timeout: 30_000,
  },
});
