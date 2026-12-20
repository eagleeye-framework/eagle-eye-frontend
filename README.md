# Eagle Eye Frontend

A geographic news dashboard built with React, TypeScript, Vite and MapLibre.
Explore a rotating globe, move into a street map and follow a selected story
across the feed, map and coverage graph.

## Run locally

Use Node 22.22.1, matching `.nvmrc`, CI and Docker.

```bash
npm ci
npm run dev
```

Open the printed localhost URL. Gateway feed is selected by default. Choose **Sample atlas** for the fictional
Portugal demonstration, which runs without a backend. Development proxies `/api` to
`http://127.0.0.1:9080`; APISIX must route `/api/news` to Gateway. Use `.env.example`
as a local `.env` to set the development proxy target to an SSH-forwarded port,
such as `EAGLE_EYE_GATEWAY_PROXY_TARGET=http://127.0.0.1:9081`, or to set a
different public API origin. Vite reads
these values at build time. All `VITE_` variables are exposed to visitors.

## Data and geography

- **Sample atlas** contains clearly labeled fictional observations, timestamps,
  coverage groups and illustrative coordinates. Portugal → Porto District → Porto
  is the primary interaction demonstration. Sample sources have no article URLs.
- **Gateway feed** uses `GET /api/news`, optional `nationId`, `keyword`, `size=20`
  and the returned opaque `nextCursor`. It preserves country provenance and
  presents article links, source names, timestamps and summaries when supplied.
- The Gateway currently serves Poland and Italy. Its records contain no resolved
  event coordinates or related-story groups. Live observations remain off the
  map and each observation shows its own source. No coordinates are inferred
  from collection areas or publisher metadata.
- The Poland selector includes all 16 voivodeships and 58 cities, with Polish names for
  locality search. Portugal and Italy retain their existing area selections. In
  Gateway mode, region/city names become locality search keywords. Additional
  text searches filter those locality results in the browser. These are textual
  matches, not resolved event geography. Load more continues the same API query.
- Gateway refreshes the first page every 60 seconds while the tab is visible.
  Loading more pauses automatic refresh to preserve your pagination. Refresh
  starts again from the first page. Authentication, streaming events and account
  features are future work.

Map data comes from OpenStreetMap through OpenFreeMap and requires internet access.
The provider attribution remains visible on the map. Country order and upstream
page pagination follow Gateway semantics; incoming observations can shift pages.

## Verification

```bash
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Browser tests cover the globe → Portugal → Porto District → Porto flow, coverage
details, graph synchronization, marker movement during panning, global reset,
mobile layout, reduced motion and empty/error states. Gateway browser
tests use intercepted API fixtures; they do not prove a remote backend is healthy.
Screenshots and failure traces are written to ignored `test-results/`.
To check a reachable real Gateway through the configured development proxy, run
`EAGLE_EYE_LIVE_GATEWAY=1 npm run test:live`. This checks Katowice search, article
links and the next cursor without API interception.

## Deployment

CI builds and verifies the static artifact on `ubuntu-24.04`, uses the shared
Eagle Eye startup smoke action, validates Compose and builds the runtime image.
Merged PRs trigger verified-artifact deployment through the shared action on
`self-hosted/linux/eagle-eye/contabo` with the `production` environment. Tagged
releases publish the verified static archive. Grant the organization runner
group access to this repository before enabling deployment.

The unprivileged Nginx container joins `backbone` as `eagle-eye-frontend:8080`
with no host port. Keep the existing `/api/news` route pointed to Gateway and
add the website route in the host-local APISIX configuration. Nginx also proxies
`/api/` to `eagle-eye-gateway:8080`, so direct frontend access uses the same Gateway.

```bash
docker compose -f compose.eagle-eye-frontend.yaml config --quiet
docker compose -f compose.eagle-eye-frontend.yaml up -d --build
```

The approved preview required sign-in during implementation. The supplied
design and interaction requirements are the visual reference.

## Geographic text search

Country, region and city fields accept typed searches and keyboard selection.
Suggestions ignore accents, letter case and hyphen/space differences. For example,
`Polska` selects Poland and `zielona gora` matches `Zielona Góra`. Press Enter or
click a suggestion to apply the search. Clear the field and press Enter to remove
that filter. Region changes clear the city selection.

Region and city fields also accept names outside the curated suggestions. These
are sent as locality keywords to the existing Gateway, where Eagle Eye performs
place and rule matching. For these additional names, the map retains the nearest
known parent view until resolved geographic coordinates are available. Countries
are matched against the configured country services. A city can be searched after
choosing a country, and choosing a known city fills in its parent region.

## Automatic releases

Every update to `main` runs CI verification and publishes the verified artifact
through the pinned `eagle-eye-actions/release` action. The next stable patch tag is
selected from the commit's history, starting at `v0.1.0`. Explicit stable
`vMAJOR.MINOR.PATCH` tag pushes select that version instead. Release runs share a
repository-wide concurrency group; reruns preserve existing releases.

Write reviewed notes in `docs/releases/<tag>.md` before merging. Otherwise GitHub
generates notes from merged PRs using `.github/release.yml`. The shared action owns
versioning, download, packaging and publication; this repository owns verification,
triggers and project-specific notes. Releases identify the verified commit; build
filenames and application version fields remain those produced by that commit.
