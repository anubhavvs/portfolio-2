# Personal Portfolio v2

[![Netlify Status](https://api.netlify.com/api/v1/badges/066e6d92-cd83-4b91-a43f-9ee0c890d3b7/deploy-status)](https://app.netlify.com/sites/anubhavvs/deploys)

Personal portfolio and blog site built with Vite and React, with content managed in Sanity.

## How content works

All site content — projects, experience, rich-text blog posts, profile, contact page copy and image, navigation, socials, and site metadata — lives in a Sanity Content Lake. A local-only Sanity Studio (`npm run studio`) is used to edit and publish it. The theme and all styling stay in code. Contact-form submissions go through a Netlify Function and Resend; the contact email address is not part of site content.

At build time the site fetches the latest published content from the Content Lake and writes it to `src/data/content.json`, which is generated but committed. When no Sanity environment is configured, the build keeps the committed snapshot with a warning.

## Built With

- [Vite](https://vite.dev/)
- [React](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Sanity](https://www.sanity.io/) (Content Lake + local Studio) and [@portabletext/react](https://www.npmjs.com/package/@portabletext/react)
- [React Spring](https://www.react-spring.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Reading time](https://www.npmjs.com/package/reading-time)
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/)

## Requirements

- Node.js **>=22.21.0** (required by `engines`; Sanity 7 floor). `.nvmrc` and the Netlify deploy stay on Node 22.
- npm
- A Sanity project you own (see Getting Started)

If you use nvm:

```bash
nvm use
```

## Getting Started

1. Create a Sanity project at [sanity.io/manage](https://www.sanity.io/manage) with a dataset named `production`.
2. Copy `.env.example` to `.env` and set:
   - `SANITY_STUDIO_PROJECT_ID` — your Sanity project ID
   - `SANITY_STUDIO_DATASET` — defaults to `production`
   - `SANITY_API_READ_TOKEN` — required at build time if the dataset is private; use a read-only Viewer token, never a write token
   - `SANITY_API_WRITE_TOKEN` — optional, only needed locally to run the migration script; never commit it
   - `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` — contact form configuration; see [Contact form](#contact-form)

The `content`, `migrate`, and `build` npm scripts load `.env` automatically when it exists; values supplied by the shell or CI environment take precedence. `sanity` and Vite also load `.env`. 3. Install dependencies and start:

```bash
npm install
npm start
```

The dev server runs at the URL printed by Vite (usually `http://localhost:5173`).

## Scripts

| Command                | Description                                                                                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run content`      | One-time fetch of published Sanity content into `src/data/content.json` (public datasets need no read token; private datasets use `SANITY_API_READ_TOKEN`)  |
| `npm run migrate`      | Migrate `scripts/fixtures/legacy-content.json` into the Content Lake; `-- --dry-run` previews without writing; a live run requires `SANITY_API_WRITE_TOKEN` |
| `npm run studio`       | Run the Sanity Studio locally (local-only; not deployed)                                                                                                    |
| `npm run studio:build` | Build the Sanity Studio (outputs local `dist/` and `.sanity/` artifacts)                                                                                    |
| `npm start`            | Start the Vite dev server (does not regenerate content)                                                                                                     |
| `npm run build`        | Fetch live content when Sanity env is set, otherwise keep the committed snapshot with a warning; then typecheck and build to `build/`                       |
| `npm run preview`      | Preview the production build locally                                                                                                                        |
| `npm run typecheck`    | Type-check with `tsc --noEmit`                                                                                                                              |
| `npm test`             | Run the Vitest suite once                                                                                                                                   |
| `npm run test:watch`   | Run Vitest in watch mode                                                                                                                                    |
| `npm run lint`         | Lint with ESLint                                                                                                                                            |
| `npm run lint:fix`     | Lint and auto-fix issues                                                                                                                                    |
| `npm run format`       | Format files with Prettier                                                                                                                                  |
| `npm run format:check` | Check formatting with Prettier                                                                                                                              |

## Publishing content

1. Edit and publish in Sanity Studio (`npm run studio`).
2. A Sanity webhook calls a Netlify build hook.
3. Netlify runs `npm run build`, which fetches the latest published content and builds the site.

Setup:

1. In Netlify: **Site settings → Build & deploy → Build hooks** → create a build hook and copy its URL.
2. In Sanity Manage: **API → Webhooks** → create a webhook that sends a POST (or GET) to the build hook URL on publish.
3. In Netlify: **Site settings → Environment variables** → set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` so the build can fetch live content. If the dataset is private, also set `SANITY_API_READ_TOKEN` to a read-only Viewer token; never set `SANITY_API_WRITE_TOKEN` in Netlify.
4. Optional (live fetch in CI): in GitHub, **Settings → Secrets and variables → Actions → Variables** → add `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`. If unset or empty, CI builds keep the committed snapshot. For a private dataset, keep these unset (the workflow does not pass a read token); never add write tokens or secrets to CI.

## Contact form

The Contact page shows one message input and an adjacent Send button; it does not display an email address. `src/components/ContactForm.tsx` posts JSON `{ message, website }` to `/api/contact`. `netlify/functions/contact.ts` validates the message, silently accepts hidden honeypot submissions, and sends the message to your inbox through the [Resend](https://resend.com) Email API.

Setup:

1. Create a [Resend](https://resend.com) account and verify the domain you want to send from. While testing, you can use Resend's onboarding sender with your Resend account email.
2. Create a Resend API key.
3. In Netlify, open **Site configuration → Environment variables** and set:
   - `RESEND_API_KEY` — Resend API key.
   - `CONTACT_TO_EMAIL` — inbox that receives messages; server-side only, never sent to the browser.
   - `CONTACT_FROM_EMAIL` — optional verified sender, for example `Portfolio Contact <contact@yourdomain.com>`; defaults to `Portfolio Contact <onboarding@resend.dev>`.
4. Redeploy. The CI deploy uploads `netlify/functions` as an artifact and runs `netlify deploy --prod --dir=build --functions=netlify/functions`; `[functions]` in `netlify.toml` also points Netlify at the same directory.

Locally, `npm start` and `npm run preview` mount the same handler at `/api/contact` through Vite middleware and read the three variables from `.env`. Without them, the form shows its retry error. Sending a message requires valid Resend credentials; a successful send clears the input and briefly changes the button label to `Sent`.

## Images and content model

- Existing images remain plain URL strings (`contentImage` with `url`/`alt`), so current paths keep working unchanged.
- Future uploads use Sanity asset references, which the build resolves to CDN URLs (with auto format and 1200px width).
- Post bodies are Portable Text (paragraphs, lists, headings, code blocks) instead of Markdown.
- Routes are unchanged, including `/post/:id`, and the `/post/first-blog` slug is preserved.

## Local artifacts

- `dist/` and `.sanity/` are local Sanity Studio build artifacts — ignored by ESLint and Prettier only; do not commit them and remove them when cleaning up.
- `.omo/` is loop evidence and is ignored by formatting and lint.

## Deployment

Deployed on Netlify from the `master` branch. `netlify.toml` runs `npm run build` and publishes the `build/` directory with Node 22.

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `master` and every pull request:

1. `npm ci` (Node from `.nvmrc`, npm cache enabled)
2. Lint, format check, typecheck, tests, production build (with optional `SANITY_STUDIO_PROJECT_ID` / `SANITY_STUDIO_DATASET` repository variables; unset means the committed snapshot)
3. On pushes to `master` only: deploys the exact `build/` and `netlify/functions` artifacts that passed CI to Netlify production via `netlify-cli` — no rebuild on Netlify, and broken code never deploys

One-time setup for the deploy step:

1. In Netlify: **User settings → Applications → Personal access token** to create a token, and note the site ID under **Site settings → General → Site ID**.
2. In GitHub: **Settings → Secrets and variables → Actions** → add `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`.
3. In Netlify: **Project configuration → Developer settings → Continuous deployment → Build settings → Configure**, toggle **Build status** to **Stopped builds**, so Netlify doesn't also build/deploy on every push (which would bypass CI) — CLI deploys still work with builds stopped. Do **not** use "Lock to stop auto publishing" on the Deploys page: that locks the production context and rejects `netlify deploy --prod` with `Deployments are "locked" for production context`.

Until the secrets are set, the deploy job warns and skips, and Netlify's own git deploy keeps working. Dependabot (`.github/dependabot.yml`) opens weekly PRs for npm and Actions updates; enable branch protection on `master` requiring the CI check before merging.

## License

[MIT](./LICENSE)
