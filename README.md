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
npm run verify   # type check, lint, format check, build: the same gate CI runs
```

| Script                 | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Dev server with hot reload                    |
| `npm run build`        | Static build into `dist/`                     |
| `npm run preview`      | Serve the built `dist/` locally               |
| `npm run check`        | `astro check`: TypeScript and content schemas |
| `npm run lint`         | ESLint (TypeScript and Astro rules)           |
| `npm run format`       | Prettier, writes changes                      |
| `npm run format:check` | Prettier, fails on unformatted files          |
| `npm run verify`       | All of the above in CI order                  |

## Layout

```
src/
  config/site.ts        site-wide settings (name, headline, indexing switch)
  layouts/BaseLayout    document shell: head, theme pre-paint, fonts, skip link
  pages/                one file per route
  styles/
    tokens.css          design tokens: colour (light and dark), type, spacing
    fonts.css           self-hosted Geist and Geist Mono
    global.css          reset and base element styles
public/
  _headers              response headers on Cloudflare
wrangler.jsonc          Cloudflare Workers static assets config
```

Content collections (`src/content/`), components and diagrams arrive in later
milestones.

## Deploy

Cloudflare Workers Builds is connected to this repository. Every push to
`main` deploys production; other branches get a preview URL. GitHub Actions
runs the quality gate on every pull request, and `main` only accepts green
pull requests. No Cloudflare credentials are stored in GitHub.

## Theme

The site follows the OS colour scheme. A visitor's explicit choice is stored in
`localStorage` under `theme` (`light` or `dark`) and applied by an inline script
in `<head>` before first paint, so dark mode never flashes white.

## License

Code is under the [MIT License](LICENSE). The site's content (writing, case
studies, diagrams, resume) is © Mathankumar Jayachandran, all rights reserved.
See [LICENSE](LICENSE) for exactly which files are which.
