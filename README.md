# Personal Portfolio v2

[![Netlify Status](https://api.netlify.com/api/v1/badges/066e6d92-cd83-4b91-a43f-9ee0c890d3b7/deploy-status)](https://app.netlify.com/sites/anubhavvs/deploys)

Personal portfolio and blog site built with Vite and React.

## Built With

- [Vite](https://vite.dev/)
- [React](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [React Markdown](https://www.npmjs.com/package/react-markdown)
- [React Spring](https://www.react-spring.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Reading time](https://www.npmjs.com/package/reading-time)
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/)

## Requirements

- Node.js 22 (pinned in `.nvmrc`, matches `netlify.toml`) — minimum supported by `engines` is `>=20.19.0`
- npm

If you use nvm:

```bash
nvm use
```

## Getting Started

```bash
npm install
npm start
```

The dev server runs at the URL printed by Vite (usually `http://localhost:5173`).

## Scripts

| Command                | Description                                               |
| ---------------------- | --------------------------------------------------------- |
| `npm start`            | Start the Vite dev server (does not regenerate blog data) |
| `npm run server`       | Regenerate `src/data/posts.json` from `posts/*.md`        |
| `npm run build`        | Regenerate blog data, typecheck, then build to `build/`   |
| `npm run preview`      | Preview the production build locally                      |
| `npm run typecheck`    | Type-check with `tsc --noEmit`                            |
| `npm test`             | Run the Vitest suite once                                 |
| `npm run test:watch`   | Run Vitest in watch mode                                  |
| `npm run lint`         | Lint with ESLint                                          |
| `npm run lint:fix`     | Lint and auto-fix issues                                  |
| `npm run format`       | Format files with Prettier                                |
| `npm run format:check` | Check formatting with Prettier                            |

## Project Structure

```text
posts/            Blog posts as Markdown with frontmatter
experience/       Work experience as Markdown with frontmatter blocks
public/           Static assets, Netlify CMS admin, redirects, blog generator
src/
  components/     Shared UI components
  pages/          Route pages and page-level styles
  common/         Shared layout and styles
  hooks/          Custom hooks
  data/           Generated posts.json and hand-maintained projects.json
  assets/         SVG assets
```

## Blog

Posts live in `posts/*.md` with `---` frontmatter. After adding or editing a post, regenerate the committed data file:

```bash
npm run server
```

Then commit both the markdown file and the updated `src/data/posts.json`.

## Experience

Work experience lives in `experience/experience.md`. Add entries newest first using a `---` frontmatter block:

```md
---
role: Job title
company: Organization
start: 2024
end: Present
location: Optional location
url: https://optional-company-link.example
tags: React, TypeScript
---
```

`role`, `company`, and `end` are required. `start` is optional for a current role whose start date is not shown. After editing, regenerate the committed data file:

```bash
npm run server
```

Commit both `experience/experience.md` and the updated `src/data/experience.json`.

## Deployment

Deployed on Netlify from the `master` branch. `netlify.toml` runs `npm run build` and publishes the `build/` directory with Node 22.

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `master` and every pull request:

1. `npm ci` (Node from `.nvmrc`, npm cache enabled)
2. Lint, format check, typecheck, tests, production build
3. On pushes to `master` only: deploys the exact `build/` artifact that passed CI to Netlify production via `netlify-cli` — no rebuild on Netlify, and broken code never deploys

One-time setup for the deploy step:

1. In Netlify: **User settings → Applications → Personal access token** to create a token, and note the site ID under **Site settings → General → Site ID**.
2. In GitHub: **Settings → Secrets and variables → Actions** → add `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`.
3. In Netlify: **Project configuration → Developer settings → Continuous deployment → Build settings → Configure**, toggle **Build status** to **Stopped builds**, so Netlify doesn't also build/deploy on every push (which would bypass CI) — CLI deploys still work with builds stopped. Do **not** use "Lock to stop auto publishing" on the Deploys page: that locks the production context and rejects `netlify deploy --prod` with `Deployments are "locked" for production context`.

Until the secrets are set, the deploy job warns and skips, and Netlify's own git deploy keeps working. Dependabot (`.github/dependabot.yml`) opens weekly PRs for npm and Actions updates; enable branch protection on `master` requiring the CI check before merging.

## License

[MIT](./LICENSE)
