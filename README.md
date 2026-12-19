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

| Script                     | What it does                                  |
| -------------------------- | --------------------------------------------- |
| `npm run dev`              | Dev server with hot reload                    |
| `npm run build`            | Static build into `dist/`                     |
| `npm run check:production` | Production build, then fails on any draft     |
| `npm run preview`          | Serve the built `dist/` locally               |
| `npm run check`            | `astro check`: TypeScript and content schemas |
| `npm run lint`             | ESLint (TypeScript and Astro rules)           |
| `npm run format`           | Prettier, writes changes                      |
| `npm run format:check`     | Prettier, fails on unformatted files          |
| `npm run test:e2e`         | Playwright + axe against the built site       |
| `npm run lighthouse`       | Lighthouse CI (mobile) against the built site |
| `npm run verify`           | Everything except Lighthouse, in CI order     |

## Layout

```
src/
  config/site.ts        site-wide settings: name, nav, profiles, indexing switch
  content.config.ts     content collection schemas (Zod)
  content/work/         case studies, one MDX file per case study
  content/posts/        blog posts, one MDX file per post
  diagrams/             one SVG diagram component per case study, plus index.ts
  assets/portrait.jpg   portrait master (see scripts/prepare-portrait.ts);
                        Astro makes the AVIF/WebP sizes at build time
  components/
    diagram/            Diagram frame and the Box and Arrow primitives
    layout/             SiteHeader, SiteFooter, PagePlaceholder (temporary)
    media/              Portrait (blueprint frame, colour on hover)
    nav/                PrevNext
    prose/              Prose, Toc, Decision, ContentSlot
    ui/                 Button, ThemeToggle, ExternalLink, EmailLink
    work/               FactStrip, CaseCard
    writing/            PostList, PostMeta, TagList, AuthorBox, RelatedLink
  layouts/BaseLayout    document shell: head, theme pre-paint, fonts, skip
                        link, header and footer
  lib/                  small helpers: paths, build mode, case study rules,
                        posts, code block theme and frame
  lib/og/               share images: which pages get one, and the 1200×630
                        drawing (resvg, bundled Geist TTFs under SIL OFL)
  pages/                one file per route, plus 404; pages/og/ renders a
                        share image per page at build time (/og/<path>.png)
  scripts/              browser scripts: theme toggle, email link, TOC,
                        code copy button, diagram draw-in
  styles/
    tokens.css          design tokens: colour (light and dark), type, spacing
    code.css            code blocks: frame, copy button, token colours
    fonts.css           self-hosted Geist and Geist Mono
    global.css          reset and base element styles
public/
  _headers              response headers on Cloudflare
scripts/check-production.ts  fails if a production build has draft content
scripts/prepare-portrait.ts  crop and light grade for the portrait master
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

## Writing

Each post is `src/content/posts/<slug>.mdx`, served at `/writing/<slug>`.
Frontmatter:

```yaml
title: Single sign-on for a Moqui application
description: 50–160 characters; the meta description and the RSS summary.
date: 2027-01-12
updated: 2027-02-01 # optional
tags: [Authentication, Moqui] # 1–5 labels; each gets /writing/tag/<slug>
related: single-sign-on # optional: a case study, linked at the end
draft: true
```

Posts can use `<Decision>` and `<ContentSlot>` like case studies. The
Writing index groups posts by year; `/rss.xml` lists the same posts.
`post-template-sample.mdx` is a permanent draft used by the tests; it never
ships.

Fenced code is highlighted at build time in both themes, with colours from
`src/lib/code-theme.ts` (all at least 4.5:1 on the code background; a test
checks every colour). Give a block a file name with `title` after the
language on the opening fence, for example
`java title="AuditEntry.java · illustrative"`.

Blocks without one show their language. A Copy button appears where the
browser allows clipboard access.

## Drafts and placeholders never reach production

Production is the Workers Builds build of `main` (`WORKERS_CI_BRANCH=main`).
Run `SITE_ENV=production npm run build` to reproduce it locally. In a
production build:

- entries with `draft: true` are left out entirely;
- any `ContentSlot`, any diagram with `pending`, and any fact left `null`
  (role, context) fails the build.

Dev, CI and branch previews build drafts, so they can be reviewed before
they are finished. CI also runs `npm run check:production`: a production
build into `dist-production/`, then a check that no draft page, feed item,
link or draft notice made it in.

## Quality gate

CI runs one job, **Quality gate**, which `main` requires on every pull
request. Beyond type check, lint, format and build it runs:

| Check          | Fails when                                                      |
| -------------- | --------------------------------------------------------------- |
| axe            | any serious or critical issue, any page, both themes            |
| Keyboard/theme | skip link, phone menu, theme persistence or pre-paint breaks    |
| Layout         | anything sticks out sideways at 360, 768, 1024 or 1440px        |
| Links          | any internal link does not return 200                           |
| Drafts         | the production build contains any draft page, link or feed item |
| Code contrast  | any code token under 4.5:1, in either theme                     |
| JS budget      | home page JavaScript over 100 KB gzipped                        |
| Share images   | a page has no 1200×630 og:image of its own, or it does not load |
| Media/motion   | portrait not AVIF/WebP; diagrams animate under reduced motion   |
| Lighthouse     | mobile performance under 95, or a11y, practices, SEO under 100  |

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

## Motion

Motion is small and optional: diagram connectors draw in once when a diagram
scrolls into view (`src/scripts/diagram-draw.ts`, CSS in `Diagram.astro`),
pages cross-fade with cross-document view transitions (plain CSS in
`global.css`), and the portrait warms from near-greyscale to colour on hover.
With `prefers-reduced-motion: reduce` none of it runs, and if the draw-in
script fails, diagrams simply show complete.

## License

Code is under the [MIT License](LICENSE). The site's content (writing, case
studies, diagrams, portrait, resume) is © Mathankumar Jayachandran, all
rights reserved. The Geist fonts in `src/lib/og/fonts/` are under the SIL Open
Font License (`OFL.txt` there).
See [LICENSE](LICENSE) for exactly which files are which.
