import { useEffect, useMemo, useState } from 'react'
import { CircleHelp, Maximize2, Minimize2, Map, Network, X } from 'lucide-react'
import { AreaSelectors } from './components/AreaSelectors'
import { AtlasMap } from './components/AtlasMap'
import { Brand } from './components/Icons'
import { CoverageDetail, displayTime } from './components/CoverageDetail'
import { Feed } from './components/Feed'
import { NewsSections } from './components/NewsSections'
import { NewsDialog } from './components/NewsDialog'
import { PlaceDetails } from './components/PlaceDetails'
import { StoryGraph } from './components/StoryGraph'
import { countries, globalSelection, gatewayCountryIds } from './data/areas'
import type { Coverage, DataMode, Selection, Story } from './data/types'
import { useFeed } from './hooks/useFeed'
import { usePlaceArea } from './hooks/usePlaceArea'
import { PlaceLookupNotice } from './components/PlaceLookupNotice'

function AtlasClock() {
  const [date, setDate] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setDate(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return (
    <time className="atlas-clock" dateTime={date.toISOString()}>
      {date.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      })}{' '}
      <b>{date.toISOString().slice(11, 16)} UTC</b>
    </time>
  )
}

export default function App() {
  const [selection, setSelection] = useState<Selection>(globalSelection)
  const [keyword, setKeyword] = useState('')
  const [placeOpen, setPlaceOpen] = useState(false)
  const [newsDialog, setNewsDialog] = useState<
    'latest' | 'history' | 'ongoing' | null
  >(null)
  const [mode, setMode] = useState<DataMode>('gateway')
  const [view, setView] = useState<'map' | 'graph'>('map')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [coverage, setCoverage] = useState<Coverage>()
  const [resetKey, setResetKey] = useState(0)
  const [focusKey, setFocusKey] = useState(0)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    const update = () => setExpanded(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  const [help, setHelp] = useState(false)
  useEffect(() => {
    if (!help) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setHelp(false)
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [help])
  const query = useMemo(() => ({ ...selection, keyword }), [selection, keyword])
  const feed = useFeed(mode, query)
  const placeLookup = usePlaceArea(mode, selection)
  const area = placeLookup.area
  const globalOverview =
    !selection.country &&
    !selection.region &&
    !selection.city &&
    !keyword.trim()
  const stories = feed.stories
  const selected =
    stories.find((story) => story.id === selectedId) ??
    (mode === 'sample' && selection.city
      ? (stories.find((story) => story.coordinates) ?? stories[0])
      : undefined)

  const focusedPlace = selection.country
    ? area.id === 'global'
      ? selection.city ||
        selection.region ||
        countries.find((country) => country.id === selection.country)?.name
      : area.name
    : undefined

  const selectedCoverage = selected?.coverage.find(
    (item) => item.id === coverage?.id,
  )

  const selectArea = (next: Selection) => {
    setSelection(next)
    setSelectedId(null)
    setCoverage(undefined)
    setKeyword('')
  }
  const reset = () => {
    selectArea(globalSelection)
    setView('map')
    setResetKey((value) => value + 1)
  }
  const selectStory = (story: Story, openDetails = true) => {
    setFocusKey((value) => value + 1)
    setSelectedId(story.id)
    setCoverage(undefined)
    if (story.sample && story.coordinates && story.city) {
      setSelection({
        country: story.country,
        region: story.region ?? '',
        city: story.city,
      })
    }
    if (openDetails) setCoverage(story.coverage[0])
  }
  const chooseView = (next: 'map' | 'graph') => {
    setView(next)
    if (next === 'graph' && !selected) setSelectedId(stories[0]?.id ?? null)
  }

  return (
    <div className="app-shell">
      <header className="topbar" inert={help}>
        <Brand />
        <div className="topbar-right">
          <AtlasClock />
          <label className="data-mode">
            <span className={`status-dot ${mode}`} />
            <select
              aria-label="Data source"
              value={mode}
              onChange={(event) => {
                if (
                  event.target.value === 'gateway' &&
                  !gatewayCountryIds.includes(selection.country)
                )
                  reset()
                setMode(event.target.value as DataMode)
                setSelectedId(null)
                setCoverage(undefined)
              }}
            >
              <option value="sample">Sample atlas</option>
              <option value="gateway">Live news</option>
            </select>
          </label>
          <button
            className="icon-button"
            aria-label="About this atlas"
            onClick={() => setHelp(true)}
          >
            <CircleHelp size={20} />
          </button>
        </div>
      </header>
      <main inert={help}>
        <nav className="edition" aria-label="Quick country selection">
          <h1>News atlas</h1>
          {countries
            .filter(
              (country) =>
                mode === 'sample' || gatewayCountryIds.includes(country.id),
            )
            .map((country) => (
              <button
                key={country.id}
                aria-pressed={selection.country === country.id}
                onClick={() => {
                  selectArea({ country: country.id, city: '', region: '' })
                  setView('map')
                }}
              >
                <i aria-hidden="true" className={'flag ' + country.id} />
                {country.name}
              </button>
            ))}
        </nav>
        <AreaSelectors
          selection={selection}
          sample={mode === 'sample'}
          onChange={selectArea}
          onReset={reset}
        />
        <PlaceLookupNotice lookup={placeLookup} />
        <div className="dashboard-grid">
          <section className="atlas-panel" aria-label="News atlas">
            <div className="atlas-toolbar">
              <div className="view-tabs" role="tablist" aria-label="Atlas view">
                <button
                  role="tab"
                  aria-selected={view === 'map'}
                  onClick={() => chooseView('map')}
                >
                  <Map size={15} /> Map view
                </button>
                <button
                  role="tab"
                  aria-selected={view === 'graph'}
                  onClick={() => chooseView('graph')}
                >
                  <Network size={15} /> Story graph
                </button>
              </div>
              {document.fullscreenEnabled && (
                <button
                  className="icon-button expand"
                  aria-label={expanded ? 'Exit full screen' : 'Full screen map'}
                  onClick={(event) => {
                    if (document.fullscreenElement)
                      void document.exitFullscreen()
                    else
                      void event.currentTarget
                        .closest('section')
                        ?.requestFullscreen()
                  }}
                >
                  {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                </button>
              )}
            </div>
            <div className="atlas-stage">
              <div
                className={
                  view === 'map' ? 'map-view visible' : 'map-view hidden'
                }
                aria-hidden={view !== 'map'}
                inert={view !== 'map'}
              >
                <AtlasMap
                  visible={
                    view === 'map' &&
                    !newsDialog &&
                    !placeOpen &&
                    !selectedCoverage &&
                    !help
                  }
                  area={area}
                  resetKey={resetKey}
                  focusKey={focusKey}
                  stories={stories}
                  selected={selected}
                  coverage={selectedCoverage}
                  onStory={selectStory}
                  onCoverage={setCoverage}
                  onReset={reset}
                />
              </div>
              {view === 'graph' && (
                <StoryGraph
                  story={selected}
                  selectedCoverage={selectedCoverage}
                  onCoverage={setCoverage}
                />
              )}
            </div>
            <div className="atlas-footer">
              <span>
                <span className="legend-dot" />
                {mode === 'sample'
                  ? 'Sample data · illustrative locations and connections'
                  : 'City markers show approximate locations'}
              </span>
              <span>
                OpenStreetMap / OpenFreeMap ·{' '}
                <a
                  href="https://www.geonames.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GeoNames
                </a>
              </span>
            </div>
          </section>
          <div
            className={`news-sidebar${focusedPlace ? ' location-focused' : ''}`}
          >
            {focusedPlace && (
              <NewsSections
                placeName={focusedPlace}
                scope={
                  selection.city
                    ? 'City'
                    : selection.region
                      ? 'Region'
                      : 'Country'
                }
                onLatest={() => setNewsDialog('latest')}
                onHistory={() => setNewsDialog('history')}
                onOngoing={() => setNewsDialog('ongoing')}
                onAboutPlace={() => setPlaceOpen(true)}
              />
            )}
            {focusedPlace && (
              <section className="brief">
                <h2>Local briefing</h2>
                {feed.status === 'loading' ? (
                  <p role="status">Loading headlines…</p>
                ) : feed.status === 'error' ? (
                  <button onClick={feed.refresh}>
                    News unavailable · Retry
                  </button>
                ) : stories.length === 0 ? (
                  <button onClick={() => setNewsDialog('history')}>
                    No current headlines. Browse history →
                  </button>
                ) : (
                  stories.slice(0, 4).map((story) => (
                    <button
                      key={story.id}
                      aria-pressed={story.id === selected?.id}
                      onClick={() => selectStory(story)}
                    >
                      <span>
                        <time>{displayTime(story.publishedAt)}</time>
                        {story.coverage[0]?.source}
                      </span>
                      {story.headline}
                      {story.summary && <small>{story.summary}</small>}
                    </button>
                  ))
                )}
              </section>
            )}
            {!focusedPlace && (
              <Feed
                {...feed}
                overview={globalOverview}
                mode={mode}
                keyword={keyword}
                onKeyword={(value) => {
                  setKeyword(value)
                  setCoverage(undefined)
                }}
                selectedId={selected?.id}
                onSelect={selectStory}
              />
            )}
          </div>
        </div>
      </main>
      {newsDialog && (
        <NewsDialog
          section={newsDialog}
          mode={mode}
          query={query}
          placeName={focusedPlace}
          selectedStoryId={selected?.id}
          onStory={(story) => {
            selectStory(story, false)
          }}
          onClose={() => setNewsDialog(null)}
        />
      )}
      {selectedCoverage && selected && (
        <CoverageDetail
          coverage={selectedCoverage}
          sample={selected.sample}
          onClose={() => setCoverage(undefined)}
        />
      )}
      {placeOpen && (
        <PlaceDetails
          placeName={focusedPlace}
          mode={mode}
          selection={selection}
          place={placeLookup.chosen}
          onClose={() => setPlaceOpen(false)}
        />
      )}
      {help && (
        <div className="modal-backdrop" onClick={() => setHelp(false)}>
          <section
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-label="About the atlas"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              aria-label="Close help"
              autoFocus
              onClick={() => setHelp(false)}
            >
              <X size={20} />
            </button>
            <Brand />
            <h2>Explore the world in context.</h2>
            <p>
              Browse recent news from connected public sources. Search by
              country, region or city, then select an article to explore its
              source and location context.
            </p>
            <p>
              Live news shows possible event cities identified in article text.
              Live markers use approximate GeoNames city centers, not exact
              incident addresses. Ambiguous reports stay in the feed. Each live
              story currently shows its original source.
            </p>
            <button className="primary-button" onClick={() => setHelp(false)}>
              Back to exploring
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
