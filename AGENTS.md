# AGENTS.md

## Git workflow

- Always do work on a dedicated branch, never directly on `master`. Create and switch to a new branch in the existing checkout before making changes (for example `feat/<slug>`, `fix/<slug>`, `docs/<slug>`), matching the repo's existing branch naming.
- Never create or use a separate git worktree, or any other copy of the repository, to isolate work. Stay in the current checkout and switch branches in place.
- `master` is the deploy branch (Netlify and the CI `deploy` job run only for pushes to `master`), so keep unmerged work off it.

Personal portfolio site: Vite 8 + React 19, React Router 7, react-spring 10, Sanity 7 (Content Lake + local-only Studio), and Vitest 4 with Testing Library, deployed on Netlify. TypeScript (strict mode) with React JSX. ESLint (flat config with typescript-eslint for TS/TSX) and Prettier are configured.

## Commands

- `npm start` — Vite dev server. Does **not** regenerate content; content comes from `src/data/content.json` (or a live Sanity fetch at build time). Contact form POSTs to `/api/contact` run the same Netlify function handler locally using `.env` credentials.
- `npm run content` — one-time fetch of published Sanity content into `src/data/content.json`; public datasets need no read token, private datasets use `SANITY_API_READ_TOKEN`.
- `npm run migrate` — migrate `scripts/fixtures/legacy-content.json` into the Content Lake (`-- --dry-run` previews; a live run needs `SANITY_API_WRITE_TOKEN` in `.env`).
- `npm run studio` — run the Sanity Studio locally (local-only; not deployed).
- `npm run studio:build` — build the Sanity Studio (local `dist/` and `.sanity/` artifacts).
- `npm run build` — `fetch-content --allow-snapshot` (fetches live published content when Sanity env is set, otherwise keeps the committed snapshot with a warning), then `tsc --noEmit`, then `vite build`. Output in `build/` (gitignored).
- `npm run preview` — serve the production build locally.
- `npm run typecheck` — `tsc --noEmit`.
- `npm test` — Vitest single run (`vitest run`); `npm run test:watch` for watch mode.
- `npm run lint` / `npm run lint:fix` — ESLint over the repo (`eslint.config.mjs`).
- `npm run format` / `npm run format:check` — Prettier (`.prettierrc`, `.prettierignore`).

## Node / tooling

- `engines` requires Node **>=22.21.0** (Sanity 7 floor); `.nvmrc` and `netlify.toml` (`NODE_VERSION = "22"`) stay on Node 22.
- `.gitattributes` forces LF line endings; `.editorconfig` mirrors the 2-space/LF conventions.
- Vitest config lives in `vite.config.mjs` (`environment: 'jsdom'`, `globals: true`, setup file `src/setupTests.ts`, `testTimeout: 60000`). `build.outDir` is `build`.

## Sanity CMS pipeline

- Content types (project, experience, post with Portable Text body, profile, contactPage, navigation, socials, siteSettings) are defined in `src/sanity/schemaTypes`; Studio config lives in `sanity.config.ts` and `sanity.cli.ts`. The contact page no longer carries an email field: its destination address lives only in server-side env (`CONTACT_TO_EMAIL`).
- Build-time fetch (`scripts/fetch-content.ts`) queries the Content Lake and writes `src/data/content.json` — **generated but committed; never hand-edit it**. Fixture content for tests and migration lives in `scripts/fixtures/`.
- The Studio is local-only (`npm run studio`); publishing in the Studio triggers a Sanity webhook → Netlify build hook → build fetches the latest published content.
- Images: existing content uses URL strings (`contentImage` with `url`/`alt`); uploaded assets use Sanity asset references resolved to CDN URLs at build.
- Post bodies are Portable Text, rendered via `src/lib/portable-text.tsx` (tests in `src/lib/portable-text.test.tsx`).
- Contact form: `src/components/ContactForm.tsx` posts `{ message, website }` JSON to `/api/contact`; `netlify/functions/contact.ts` validates it, absorbs a hidden honeypot trap, and sends via Resend using `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and optional `CONTACT_FROM_EMAIL`. A Vite middleware mounts the same handler for `npm start` and `npm run preview`. Tests live in `src/components/ContactForm.test.tsx`, `src/App.test.tsx`, and `netlify/contact.test.ts`.
- Routes are unchanged, including `/post/:id`, and the `/post/first-blog` slug is preserved.
- A metadata plugin (`vite.config.mjs` html transform) injects site name/meta description into `index.html` from the content snapshot.

Legacy removals: the `posts/` and `experience/` markdown sources, `public/main.js`/`public/experience.js` generators, `src/data/posts.json`/`src/data/experience.json`, and the Netlify CMS admin (`public/admin/`) are gone, as is `react-markdown`. Content is loaded via `src/content/content.ts`; schema lives in `src/content/schema.ts`.

## Architecture / conventions

- Routing and page transitions all live in `src/pages/Main.tsx` (BrowserRouter; routes `/`, `/projects`, `/experience`, `/contact`, `/blog`, `/post/:id`; catch-all renders "Not Found").
- Pages in `src/pages/` and components in `src/components/` pair with CSS Modules (`*.module.css`); shared styling lives in `src/index.css`, `src/App.css`, `src/common/style.module.css`.
- Shared page prop types (`Theme`, `HoverHandlers`, `AnimatedPageStyle`, `PageProps`) live in `src/types.ts`; `Post`, `Project`, and `Experience` are re-exported from `src/content/schema.ts`. Vite client and SVG module declarations live in `src/vite-env.d.ts`.
- `src/App.tsx` drives a custom cursor and menu overlay; each page receives `style`, `mouseEnter`, `mouseLeave` props for transitions/cursor.
- `public/_redirects` (`/* /index.html 200`) provides the Netlify SPA fallback; keep it if adding routes.
- `.env` (from `.env.example`) holds `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`, optional `SANITY_API_READ_TOKEN` (read-only Viewer token for private dataset builds; never commit), optional `SANITY_API_WRITE_TOKEN` (local migration only; never commit), plus contact form settings `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and optional `CONTACT_FROM_EMAIL` (also configured in Netlify for production; never commit them).
- The `content`, `migrate`, and `build` npm scripts load `.env` automatically with Node's `--env-file-if-exists=.env`; shell/CI env values take precedence. `sanity` and Vite also load `.env`.
- Deploy target is Netlify tied to the `master` branch (see README badge, `netlify.toml`). `netlify.toml` declares `[functions] directory = "netlify/functions"`; CI uploads `netlify/functions` alongside `build/` and deploys with `--functions=netlify/functions`. CI (`.github/workflows/ci.yml`) can pass optional `SANITY_STUDIO_PROJECT_ID`/`SANITY_STUDIO_DATASET` repository variables into the build step; unset means the committed snapshot is used. For a private dataset, keep CI variables unset because the workflow does not pass a read token. Contact form secrets live only in Netlify environment variables.
