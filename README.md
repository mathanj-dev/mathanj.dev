# mathanj.dev

Source for [mathanj.dev](https://mathanj.dev), the engineering portfolio and
blog of Mathankumar Jayachandran.

A static site: Astro, TypeScript (strict) and plain CSS, served from
Cloudflare Workers static assets. No backend, no CMS, no client framework.

## Develop

Requires Node 22.23.4 or later (see `.nvmrc`).

```sh
npm ci
npm run dev      # http://localhost:4321
npm run verify   # type check, lint, format check, build, end-to-end tests
```

The end-to-end tests need Playwright's Chromium once: `npx playwright install
chromium`. On a machine that already has Chromium, point
`PLAYWRIGHT_CHROMIUM_PATH` at it instead.

| Script                 | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Dev server with hot reload                    |
| `npm run build`        | Static build into `dist/`                     |
| `npm run preview`      | Serve the built `dist/` locally               |
| `npm run check`        | `astro check`: TypeScript and content schemas |
| `npm run lint`         | ESLint (TypeScript and Astro rules)           |
| `npm run format`       | Prettier, writes changes                      |
| `npm run format:check` | Prettier, fails on unformatted files          |
| `npm run test:e2e`     | Playwright + axe against the built site       |
| `npm run lighthouse`   | Lighthouse CI (mobile) against the built site |
| `npm run verify`       | Everything except Lighthouse, in CI order     |

## Layout

```
src/
  config/site.ts        site-wide settings: name, nav, profiles, indexing switch
  content.config.ts     content collection schemas (Zod)
  content/work/         case studies, one MDX file per case study
  diagrams/             one SVG diagram component per case study, plus index.ts
  components/
    diagram/            Diagram frame and the Box and Arrow primitives
    layout/             SiteHeader, SiteFooter, PagePlaceholder (temporary)
    nav/                PrevNext
    prose/              Prose, Toc, Decision, ContentSlot
    ui/                 Button, ThemeToggle, ExternalLink, EmailLink
    work/               FactStrip, CaseCard
  layouts/BaseLayout    document shell: head, theme pre-paint, fonts, skip
                        link, header and footer
  lib/                  small helpers: paths, build mode, case study rules
  pages/                one file per route, plus 404
  scripts/              browser scripts: theme toggle, email link, TOC
  styles/
    tokens.css          design tokens: colour (light and dark), type, spacing
    fonts.css           self-hosted Geist and Geist Mono
    global.css          reset and base element styles
public/
  _headers              response headers on Cloudflare
tests/e2e/              Playwright specs; pages are discovered from dist/
playwright.config.ts
lighthouserc.json       Lighthouse CI budgets
wrangler.jsonc          Cloudflare Workers static assets config
```

## Case studies

Each case study is `src/content/work/<slug>.mdx` and is served at
`/work/<slug>`. Frontmatter is checked against the schema in
`src/content.config.ts`. The body must use exactly these h2 sections, in
order, or the build fails: Overview, Problem, Architecture, My
responsibilities, Challenges, Solutions, Outcome, What I'd do differently.

The body can use two components without importing them:

- `<Decision title="…">` for one key trade-off per section.
- `<ContentSlot label="…">` for text that is still to be written.

The `diagram` field names a component in `src/diagrams/`, drawn with `Box`
and `Arrow` and listed in `src/diagrams/index.ts`. A diagram needs `alt`
text, and can have a stacked `tall` version for phones.

### Drafts and placeholders never reach production

Production is the Workers Builds build of `main` (`WORKERS_CI_BRANCH=main`).
Run `SITE_ENV=production npm run build` to reproduce it locally. In a
production build:

- entries with `draft: true` are left out entirely;
- any `ContentSlot`, any diagram with `pending`, and any fact left `null`
  (role, context, period) fails the build.

Dev, CI and branch previews build drafts, so they can be reviewed before
they are finished.

## Quality gate

CI runs one job, **Quality gate**, which `main` requires on every pull
request. Beyond type check, lint, format and build it runs:

| Check          | Fails when                                                     |
| -------------- | -------------------------------------------------------------- |
| axe            | any serious or critical issue, any page, both themes           |
| Keyboard/theme | skip link, phone menu, theme persistence or pre-paint breaks   |
| Layout         | anything sticks out sideways at 360, 768, 1024 or 1440px       |
| Links          | any internal link does not return 200                          |
| JS budget      | home page JavaScript over 100 KB gzipped                       |
| Lighthouse     | mobile performance under 95, or a11y, practices, SEO under 100 |

Lighthouse skips `is-crawlable` while the site is `noindex` before launch;
remove that from `lighthouserc.json` when `site.indexable` turns true.

## Deploy

Cloudflare Workers Builds is connected to this repository. Every push to
`main` deploys production; other branches get a preview URL. GitHub Actions
runs the quality gate on every pull request, and `main` only accepts green
pull requests. No Cloudflare credentials are stored in GitHub.

## Theme

The site follows the OS colour scheme. The header toggle cycles system, light
and dark; an explicit choice is stored in `localStorage` under `theme`
(`light` or `dark`) and applied by an inline script in `<head>` before first
paint, so dark mode never flashes white. The toggle is hidden when JavaScript
is off; everything else, including the phone menu (native Popover API), works
without it.

## License

Code is under the [MIT License](LICENSE). The site's content (writing, case
studies, diagrams, resume) is © Mathankumar Jayachandran, all rights reserved.
See [LICENSE](LICENSE) for exactly which files are which.
