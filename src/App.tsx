import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  CircleHelp,
  Globe2,
  Layers2,
  Map,
  Network,
  Newspaper,
  X,
} from 'lucide-react'
import { AreaSelectors } from './components/AreaSelectors'
import { AtlasMap } from './components/AtlasMap'
import { Brand } from './components/Icons'
import { CoverageDetail } from './components/CoverageDetail'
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
  const selectStory = (story: Story) => {
    setFocusKey((value) => value + 1)
    setSelectedId(story.id)
    setCoverage(undefined)
    if (story.sample && story.coordinates && story.city) {
      setSelection({
        country: story.country,
        region: story.region ?? '',
        city: story.city,
      })
    } else {
      setCoverage(story.coverage[0])
    }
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
          <span className="workspace-label">
            <Globe2 size={14} /> OPEN-SOURCE NEWS
          </span>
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
        <div className="page-heading">
          <div>
            <div className="breadcrumb">
              <span className="heading-dot" /> WORLD NEWS, LOCAL CONTEXT
            </div>
            <h1>
              The world, in context<span>.</span>
            </h1>
            <p>
              Discover the past day’s news. Explore the places behind the
              headlines.
            </p>
          </div>
          <label className="data-mode">
            <span className={`status-dot ${mode}`} />
            <select
              aria-label="Data source"
              value={mode}
              onChange={(event) => {
                setMode(event.target.value as DataMode)
                setSelectedId(null)
                setCoverage(undefined)
              }}
            >
              <option value="sample">Sample atlas</option>
              <option value="gateway">Live news</option>
            </select>
          </label>
        </div>
        <AreaSelectors
          selection={selection}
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
              <span className="area-label">
                <Layers2 size={14} />
                {area.id === 'global'
                  ? `${mode === 'gateway' ? gatewayCountryIds.length : countries.length} countries`
                  : area.name}
              </span>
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
              {selectedCoverage && selected && (
                <CoverageDetail
                  coverage={selectedCoverage}
                  sample={selected.sample}
                  onClose={() => setCoverage(undefined)}
                />
              )}
              {view === 'map' && selected && !selectedCoverage && (
                <div className="selected-story">
                  <span className="selected-icon">
                    <Newspaper size={18} />
                  </span>
                  <div>
                    <span className="eyebrow">
                      {selected.coordinates
                        ? 'SELECTED EPICENTER'
                        : 'SELECTED STORY'}
                    </span>
                    <h3>{selected.headline}</h3>
                    <button onClick={() => setCoverage(selected.coverage[0])}>
                      Explore coverage <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              )}
              {view === 'map' && !selection.country && !selected && (
                <div className="explore-hint">
                  <span className="hint-icon">
                    <Globe2 size={19} />
                  </span>
                  <div>
                    <strong>A world of perspectives</strong>
                    <span>
                      Choose a place above, or open a story from the news feed.
                    </span>
                  </div>
                </div>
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
        <footer className="page-footer">
          <span>
            EAGLE EYE<span className="footer-divider">/</span>A wider
            perspective.
          </span>
          <span>Public sources. Connected stories.</span>
        </footer>
      </main>
      {newsDialog && (
        <NewsDialog
          section={newsDialog}
          mode={mode}
          query={query}
          placeName={focusedPlace}
          selectedStoryId={selected?.id}
          onStory={(story) => {
            selectStory(story)
            setCoverage(undefined)
          }}
          onClose={() => setNewsDialog(null)}
        />
      )}
      {placeOpen && (
        <PlaceDetails
          placeName={focusedPlace}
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
