# Repository Guidelines

## Project Structure

Eagle Eye Frontend is a React and TypeScript application built with Vite.
`src/App.tsx` owns shared area, story and coverage selection. Reusable UI lives
in `src/components/`, data contracts and adapters in `src/data/`, and request and
motion hooks in `src/hooks/`. `src/styles.css` defines the dashboard design.
`public/` holds static assets. Browser flows live in `tests/`; adapter regressions
sit alongside their source as `*.test.ts`.

## Development and Verification

Use the Node version in `.nvmrc` and the committed npm lockfile.

- `npm ci` installs the locked dependencies.
- `npm run dev` starts the local app and proxies `/api` to port 9080.
- `npm run build` checks TypeScript and creates `dist/`.
- `npm test` runs Vitest adapter regressions.
- `npx playwright install chromium` installs the browser for `npm run test:e2e`.
- `npm run format` formats source with the pinned Prettier version.

## Coding Conventions

Use descriptive TypeScript types, two-space indentation, single quotes and no
semicolons. Follow `.prettierrc.json`. Name React components in PascalCase and
hooks with a `use` prefix. Keep map coordinates in longitude, latitude order.
Use MapLibre sources and markers for geographic overlays so they follow camera
movement. Respect reduced motion and provide accessible labels for controls.

## Data Boundaries

Keep Gateway observations separate from fictional sample stories. Sample data
must be labeled. Collection areas and publisher locations are provenance and
must never become inferred event coordinates. Render article text safely and
accept only HTTP or HTTPS article links. All `VITE_` variables are public.
Never commit `.env`, generated builds, browser traces or credentials.

## Pull Requests and Deployment

Use short imperative commit subjects, following the other Eagle Eye services.
Describe behavior, verification and sample-data limitations in PRs. Include
desktop and mobile screenshots for visual changes. Add regressions for concrete
failures in paging, selection or data handling. CI and deployment use pinned
`eagle-eye-actions` composites. Keep verified-artifact deployment, the Contabo
runner labels and the `production` environment. APISIX routes remain host-managed.
