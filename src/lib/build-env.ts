/**
 * Which kind of build this is.
 *
 * Production is the build that Cloudflare Workers Builds runs for `main`
 * (it sets WORKERS_CI_BRANCH), or any build run with SITE_ENV=production
 * to reproduce it locally. Everything else (dev server, CI, branch
 * previews) is a preview build.
 *
 * Production builds leave out draft content and refuse to render any
 * unfilled content slot or unreviewed diagram, so placeholders can never
 * reach the live site.
 */
const env = process.env;

export const isProductionBuild =
  env["SITE_ENV"] === "production" || env["WORKERS_CI_BRANCH"] === "main";

/** Draft entries are listed and built only outside production. */
export const includeDrafts = !isProductionBuild;

/**
 * Throws in a production build. Used by placeholders so a page that still
 * has one fails the build instead of shipping.
 */
export function assertNotProduction(what: string): void {
  if (isProductionBuild) {
    throw new Error(
      `${what} cannot ship: fill it in, or mark the entry as draft.`,
    );
  }
}
