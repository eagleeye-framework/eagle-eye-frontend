# Eagle Eye Frontend

A geographic news dashboard built with React, TypeScript, Vite and MapLibre.
Explore a rotating globe, move into a street map and follow a selected story
across the feed, map and coverage graph.

See the [desktop globe](docs/screenshots/atlas-overview.png) and
[mobile Porto briefing](docs/screenshots/atlas-porto-mobile.png) in Sample atlas mode.

## Run locally

Use Node 22.22.1, matching `.nvmrc`, CI and Docker.

```bash
npm ci
npm run dev
```

Open the printed localhost URL. Live news is selected by default. Choose **Sample atlas** for the fictional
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
- **Live news** uses `GET /api/news`, optional `nationId`, `keyword`, `size=20`
  and the returned opaque `nextCursor`. It preserves country provenance and
  presents article links, source names, timestamps and summaries when supplied.
- The Gateway currently serves Poland and Italy. Its records contain no resolved
  related-story groups. Supported live observations use response-only approximate
  event-city markers; each observation shows its own source. No coordinates are inferred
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
place and rule matching. Live city and region navigation now resolves names against the imported country
place registry through `GET /api/places`; it is not limited to curated suggestions.
Imported aliases and configured inflections work for any imported locality.
Country, type and optional selected-region scoping prevent cross-country matches.
One coordinate-bearing result centers the map. Multiple results require an explicit
map-location choice, while missing coordinates, no matches and service failures
leave the map at its nearest known parent with a compact status message. Countries
are matched against the configured country services. A city can be searched after
choosing a country, and choosing a known city fills in its parent region.

## Current live news

The live feed shows articles published within the last rolling 24 hours, using
RSS `pubDate` or provider `published_at` / `publishedAt`, including timezone offsets.
Recent collection does not make an older article current. Missing, invalid,
timezone-free and future publication dates are excluded from the current view.
Original upstream timestamps and Mongo history remain unchanged.

The adapter filters every page and the displayed stories expire on the 60-second
refresh tick, including after loading more pages. Map and graph selections use the
same filtered stories. A page may be empty while a continuation cursor still exists;
use Load more to inspect subsequent observations. The country API must apply the same publication-time window before pagination;
its corresponding backend change is tracked separately.
The sample atlas remains an explicitly labeled, fixed fictional demonstration.
History opens in a modal window and loads older publications from the Gateway.

## Live geographic markers

The adapter accepts nullable `items[].observation.eventLocation` from Gateway.
Only supported `CITY_CENTER` locations with finite in-range coordinates, place ID,
city/country and title/description rule evidence produce markers. Missing or invalid
locations keep their reports in the feed. Collection areas, publisher locations and
selected search areas never supply fallback event coordinates.

Markers show possible city locations using approximate GeoNames points. Coverage
shows the supporting excerpt and whether it matched the title or description.
Selecting a live story focuses the map without changing the search or pagination;
subsequent panning survives refresh. Markers use MapLibre geographic anchoring and
respect reduced motion. Feed, map and graph share the selected observation. Live
coverage nodes are not assigned invented independent coordinates or relationships.

The backend uses imported localities covered by its configured country location rules.
Both Latest and History now use the same enrichment as ordinary news searches.
Deploy the correct PL/IT rule file and import the corresponding GeoNames places.
No external geocoding credentials are required. The sample atlas remains labeled
fictional data. Multiple reports in one city share its approximate point; clustering
is not part of this change. Deploy the companion country API change to supply locations;
older API responses without the field remain supported.

## Dashboard presentation

The atlas toolbar contains the single Map view / Story graph switch on desktop
and mobile. The header has no account avatar until accounts are available.
News headings, search and status messages use plain news terminology.
Off-white surfaces use blue for controls, teal for location search, coral for the
selected story, and colored category labels. These colors do not indicate source
verification or alert severity. Sample stories remain labeled, and live news
continues to use the Gateway and the rolling 24-hour publication window.

Visual references (fictional sample atlas, reduced motion enabled):
[desktop](docs/screenshots/dashboard-desktop.jpg),
[mobile](docs/screenshots/dashboard-mobile.jpg), and
[story graph](docs/screenshots/dashboard-graph.jpg).

## News and place sidebar

Latest integration previews (clearly labeled screenshot fixtures, not live reports):
[desktop](docs/screenshots/global-latest-desktop.jpg) and
[mobile](docs/screenshots/global-latest-mobile.jpg).

The default global **Top news** view requests `/api/news/latest?size=10` from the
Gateway and displays up to ten stories total across all configured countries.
Stories follow the Gateway's publication-time order; importance scoring is not
implemented. The panel labels this as “Newest first,” supports refresh and usable
loading/empty/error states, and refreshes every minute while visible. It has no
load-more button: the overview remains bounded to ten articles.

Selecting a country/region/city or submitting a text search uses the existing
`/api/news` feed with its cursor pagination. Clearing filters restores global
Latest. Story selection is shared with the map and graph; only supplied event
coordinates produce markers. Sample mode remains explicitly labeled.

Deploy Eagle Eye's `/api/feeds/latest` and Gateway's `/api/news/latest` before
activating this frontend. Country services retain publication parsing/filtering;
the frontend retains its existing 24-hour display guard. APISIX must forward
the new Gateway path if its routes are explicitly listed. No server route or
secret changes are included here.

History, Ongoing events and About this place each open native modal windows.
History loads `/api/news/history` only while its window is open, scoped to the main
country/place selection, with an independent keyword search, cursor paging, refresh
and article coverage. It shows reports strictly older than 24 hours and retains
normalized Gateway publication timestamps. Unknown/future dates remain excluded;
there is no arbitrary 30-day cap. The current feed stays in place behind the window.
Closing the window aborts its pending requests and restores focus to its trigger.
Ongoing events still displays **In development**. Sample mode has no archive fixtures.
On mobile, the sidebar stacks below the map and modal content scrolls within the viewport.

**About this place** opens a Wikipedia overview for the selected country, region
or city, separate from the news archive. It verifies the registry identity through
Eagle Eye and displays attribution and licence links. The modal supports Escape,
backdrop and close-button dismissal, keyboard focus, and focus return to its trigger.

No mock events, ranking or inferred active status are added.
The general place-lookup integration below supports map navigation and About identity resolution. Dev/prod server separation remains deferred; the requested
future mapping is develop → dev and main → production.

Sidebar previews: [global overview](docs/screenshots/global-overview.jpg),
[desktop](docs/screenshots/sidebar-desktop.jpg),
[mobile](docs/screenshots/sidebar-mobile.jpg),
[place popup](docs/screenshots/place-dialog-desktop.jpg), and
[mobile popup](docs/screenshots/place-dialog-mobile.jpg).

## General place navigation rollout

Deploy the companion country API and Gateway place-lookup changes before this UI.
The lookup uses the existing public `/api/` proxy and requires GeoNames imports
for each country; there is no external geocoder or per-city frontend patch.
If APISIX routes API paths explicitly, forward GET `/api/places` to Gateway.
Curated areas remain optional suggestions and support the separate sample atlas.
Unknown spellings absent from the registry cannot be resolved automatically.

Lookup requests are canceled and keyed by the current country/region/city selection.
Their results do not recenter on news refresh. Registry coordinates are navigation
context only: they never add article markers. Live news does not auto-select an
unrelated report when a city is searched; explicit story selection still focuses
its independently supported event city. Selecting a same-named map candidate does
not claim that every keyword-search result happened there.

Registry lookup visual previews (intercepted GeoNames response, empty news feed):
[desktop](docs/screenshots/registry-place-desktop.jpg), [mobile](docs/screenshots/registry-place-mobile.jpg).

## Light dashboard and modal sections

The dashboard now uses off-white surfaces, dark slate text, blue accents and clearer
controls. The free [OpenFreeMap Liberty style](https://openfreemap.org/quick_start/)
provides a familiar light road map with parks, waterways and place labels. Attribution,
anchored event markers, globe rotation/drag/pause/reset and reduced motion remain.
This is not a Google Maps integration and needs no Google API key.

History, Ongoing and place information share one native dialog component for focus
trapping, Escape, backdrop and close-button dismissal. History reuses the existing
feed adapter/hook/component; archive articles are not removed by the current-news
24-hour filter. Current-news ranking will later come from the enricher.

Current UI previews use clearly labeled screenshot fixtures, not live reports:
[desktop](docs/screenshots/light-dashboard-desktop.jpg),
[mobile](docs/screenshots/light-dashboard-mobile.jpg),
[History desktop](docs/screenshots/history-dialog-desktop.jpg),
[History mobile](docs/screenshots/history-dialog-mobile.jpg),
[Ongoing popup](docs/screenshots/ongoing-dialog-mobile.jpg).
The [street-map preview](docs/screenshots/light-street-map-desktop.jpg) uses the
explicitly labeled sample atlas on a real basemap.

## Geographic feed labels

Live cards show the supported event city and country instead of a fabricated
“World” topic. City chips identify approximate locations; source attribution remains
visible below the headline. Reports without a supported event city show the country
coverage scope, never a guessed city or pin. Topic badges remain for explicit sample
categories until the enricher supplies real classifications.

The API enriches Latest and History once per page before wrapping publication
metadata. Gateway already preserves `observation.eventLocation`; no Gateway change
is needed. Selecting a located live report or its map pin highlights the pulsing
city epicenter and opens its evidence/coverage. This represents a possible event
city, not confirmation that an incident is ongoing.

Geographic card/marker previews (labeled fixtures, not live reports):
[desktop](docs/screenshots/geographic-cards-desktop.jpg),
[selected city](docs/screenshots/selected-city-marker-desktop.jpg), and
[mobile](docs/screenshots/geographic-cards-mobile.jpg).
Pins use stronger blue/coral contrast and a larger selected target while respecting
reduced motion. Approximate city points are not exact incident addresses.

## Article previews

Feed cards show a compact thumbnail when the provider supplies `article.image`, or
when an image is embedded in the RSS description/provider HTML content. Relative
image paths resolve against the original article URL. Images load lazily and use
no-referrer requests; unavailable previews disappear without a broken-image icon.
Articles without supplied images remain normal text cards. The frontend does not
fetch article pages, invent images, or require another image service. RSS enclosure
or media-thumbnail XML fields are not currently in the stored RSS contract.

Thumbnail previews use labeled fixtures, not real article photographs:
[desktop](docs/screenshots/article-previews-desktop.jpg) and
[mobile](docs/screenshots/article-previews-mobile.jpg).

## Browser workflow diagnostics

The fixture-based UI suite mocks its initial global Gateway request, so it does not
require a service on localhost:9080. Publication-date-only scenarios fix `Date` while
leaving browser timers and animation frames running. History reopening waits for
archive content before testing close/focus return; the aging test keeps its explicitly
controlled clock so it can advance time.

CI retains `test-results`/Playwright traces as
`eagle-eye-frontend-browser-diagnostics-<run-id>-<attempt>` for seven days on failure.
The reusable CI workflow supplies these diagnostics for ordinary CI, release and
deployment verification. Failed verification still blocks deployment and verified
artifact publication; no timeout increase, forced clicks or test retries are added.

Browser race fixes: the publication-aging fixture now expires five minutes after
the fixed starting clock, beyond the scenario's 90-second deadline. It verifies
both articles before explicitly advancing past expiry. The marker flow captures
the same non-null, settled position that passes its pan check and waits through
marker replacement during refresh before comparing both screen axes. These checks
retain the publication/selection/anchoring assertions without extending timeouts,
forcing clicks or enabling retries. Deployment remains gated on verification.

### About this place

The location card opens a Wikipedia overview in a modal. Cities and regions use
an unambiguous GeoNames ID from registry navigation; country IDs are resolved
when the window opens. The browser requests
`GET /api/places/{placeId}/about?nationId={country}` through the configured Gateway.
Eagle Eye verifies the Wikipedia entity against the selected GeoNames ID and
returns plain-text sections, attribution and licence links. The window supports
loading, missing-overview, provider-error and retry states; closing aborts requests.
Only the overview is available today. Separate historical/cultural sections and
travel hints are future work. Sample mode does not request or invent encyclopedia
content. Deploy the country API implementation before this frontend change.

### Article windows

Selecting news from Top news, Latest news, History, a map marker or a graph
coverage node opens a centered article window. It shows the headline, publisher,
publication time, available summary, original link and any approximate-location
evidence. Article details no longer occupy the globe/map panel. Closing an
article returns focus to its trigger; Latest and History retain their filters,
pages and selection underneath. Map selection stays synchronized.

Article window previews: [desktop](docs/screenshots/article-window-desktop.png)
and [mobile](docs/screenshots/article-window-mobile.png), captured with local API
fixtures.

About requests allow 65 seconds in the browser and in their dedicated Nginx proxy
location. The Gateway's About limit is 60 seconds and Eagle Eye's complete lookup
deadline is 55 seconds. News requests and other API proxy routes keep their
existing limits; no frontend environment variable is required.

About responses may contain a nullable `image` object with URL, filename,
plain-text alternative text, dimensions, file source URL, artist, credit,
attribution and image licence. The window renders it above the description,
with separate image source/licence links. Links and image URLs accept HTTP(S)
only, credit text is escaped by React, and an unavailable image is hidden while
keeping the article text visible. Image orchestration remains in Eagle Eye;
Gateway forwards the object unchanged. Older responses without `image` work too.

Place-image previews: [desktop](docs/screenshots/place-image-desktop.png) and
[mobile](docs/screenshots/place-image-mobile.png), captured with an illustrative
API image fixture.

The overview globe uses bundled [Natural Earth 1:110m country boundaries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson)
(public domain, geometry only, rounded to three decimal places). OpenFreeMap
provides street detail from zoom 3.2. The local briefing uses the current feed
and opens up to four headlines directly from the location sidebar.
