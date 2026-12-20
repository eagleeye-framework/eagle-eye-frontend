import {
  CalendarDays,
  ChevronRight,
  RefreshCw,
  Search,
  TrendingUp,
  WifiOff,
} from 'lucide-react'
import type { DataMode, Story } from '../data/types'
import { displayTime } from './CoverageDetail'

interface Props {
  overview?: boolean
  stories: Story[]
  selectedId?: string
  status: string
  error: string
  mode: DataMode
  keyword: string
  onKeyword: (keyword: string) => void
  onSelect: (story: Story) => void
  refresh: () => void
  nextCursor: string | null
  loadingMore: boolean
  loadMore: () => void
}

export function Feed(props: Props) {
  return (
    <aside
      className="feed-panel"
      aria-label={props.overview ? 'Top news' : 'Latest news'}
    >
      <div className="feed-heading">
        <div>
          <div className="eyebrow">
            {props.overview
              ? 'ALL AVAILABLE COUNTRIES'
              : 'THE WORLD, IN CONTEXT'}
          </div>
          <h2>
            {props.overview ? 'Top news' : 'Latest news'}
            {!props.overview && <span>{props.stories.length}</span>}
          </h2>
        </div>
        {!props.overview && (
          <button
            className="icon-button"
            aria-label="Refresh feed"
            onClick={props.refresh}
            disabled={props.status === 'loading'}
          >
            <RefreshCw
              size={17}
              className={props.status === 'loading' ? 'spin' : ''}
            />
          </button>
        )}
      </div>
      <form
        className="search-box"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          props.onKeyword(
            new FormData(event.currentTarget)
              .get('keyword')
              ?.toString()
              .trim() ?? '',
          )
        }}
      >
        <Search size={17} />
        <input
          key={props.keyword}
          type="search"
          name="keyword"
          aria-label="Search news"
          placeholder="Search news…"
          defaultValue={props.keyword}
        />
        <button type="submit" aria-label="Submit search">
          <ChevronRight size={17} />
        </button>
      </form>
      {!props.overview && (
        <div className="feed-context">
          <span>
            <CalendarDays size={13} />{' '}
            {props.mode === 'sample'
              ? 'Sample stories'
              : 'Published in the last 7 days'}
          </span>
          <span>
            {props.mode === 'sample' ? '19 DEC 2026' : 'Refreshes every minute'}
          </span>
        </div>
      )}
      <div
        className="feed-list"
        aria-live="polite"
        aria-busy={!props.overview && props.status === 'loading'}
      >
        {props.overview ? (
          <div className="feed-state">
            <TrendingUp size={27} />
            <h3>In development</h3>
            <p>
              The 10 hottest stories across all available countries will appear
              here.
            </p>
          </div>
        ) : (
          <>
            {props.status === 'loading' && (
              <div className="feed-state">
                <RefreshCw className="spin" size={25} />
                <h3>Loading news</h3>
                <p>Connecting to the selected feed.</p>
              </div>
            )}
            {props.status === 'error' && (
              <div className="feed-state">
                <WifiOff size={27} />
                <h3>Feed unavailable</h3>
                <p role="alert">{props.error}</p>
                <button className="text-button" onClick={props.refresh}>
                  Try again
                </button>
              </div>
            )}
            {props.status === 'ready' && props.stories.length === 0 && (
              <div className="feed-state">
                <Search size={27} />
                <h3>No matching news</h3>
                <p>
                  {props.mode === 'gateway'
                    ? 'No articles from the past week match this search. Try another place or a broader search.'
                    : 'Try a wider area or another search.'}
                </p>
                {props.keyword && (
                  <button
                    className="text-button"
                    onClick={() => props.onKeyword('')}
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
            {props.status === 'ready' &&
              props.stories.map((story) => (
                <button
                  key={story.id}
                  className={`feed-story ${props.selectedId === story.id ? 'selected' : ''}`}
                  onClick={() => props.onSelect(story)}
                  aria-pressed={props.selectedId === story.id}
                >
                  <div className="story-meta">
                    <span
                      className={`category category-${story.category.toLowerCase()}`}
                    >
                      {story.category}
                    </span>
                    <span>{story.country.toUpperCase()}</span>
                  </div>
                  <h3>{story.headline}</h3>
                  <p>
                    {story.summary ??
                      'Open this story to read the available coverage.'}
                  </p>
                  <div className="story-bottom">
                    <span>
                      {story.eventLocation
                        ? `${story.eventLocation.name} · approximate`
                        : story.city
                          ? story.city.charAt(0).toUpperCase() +
                            story.city.slice(1)
                          : 'Location unresolved'}
                    </span>
                    <span>
                      {story.coverage.length}{' '}
                      {story.coverage.length === 1 ? 'source' : 'sources'}
                      <ChevronRight size={13} />
                    </span>
                  </div>
                  <time className="story-time">
                    {displayTime(story.publishedAt)}
                  </time>
                </button>
              ))}
            {props.status === 'ready' && props.error && (
              <p className="pagination-error" role="alert">
                {props.error}
              </p>
            )}
            {props.nextCursor && (
              <button
                className="load-more"
                disabled={props.loadingMore}
                onClick={props.loadMore}
              >
                {props.loadingMore ? 'Loading…' : 'Load more news'}
              </button>
            )}
          </>
        )}
      </div>
      {!props.overview && (
        <div className="feed-footer">
          <span className="legend-dot" />
          {props.mode === 'sample'
            ? 'Illustrative stories · sample data'
            : 'Approximate cities · unresolved reports stay in the feed'}
        </div>
      )}
    </aside>
  )
}
