import {
  CalendarDays,
  ChevronRight,
  MapPin,
  RefreshCw,
  Search,
  WifiOff,
} from 'lucide-react'
import { countries } from '../data/areas'
import type { DataMode, Story } from '../data/types'
import { displayTime } from './CoverageDetail'
import { ArticlePreview } from './ArticlePreview'

interface Props {
  overview?: boolean
  history?: boolean
  embedded?: boolean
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

function countryName(code: string) {
  return (
    countries.find((country) => country.id === code.toLowerCase())?.name ??
    code.toUpperCase()
  )
}

export function Feed(props: Props) {
  const title = props.history
    ? 'History'
    : props.overview
      ? 'Top news'
      : 'Latest news'
  return (
    <aside className="feed-panel" aria-label={title}>
      {!props.embedded && (
        <div className="feed-heading">
          <div>
            <div className="eyebrow">
              {props.overview ? 'WORLD BRIEFING' : 'SEARCH RESULTS'}
            </div>
            <h2>
              {title}
              {!props.overview && <span>{props.stories.length}</span>}
            </h2>
          </div>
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
        </div>
      )}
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
          onChange={(event) => {
            if (!event.target.value && props.keyword) props.onKeyword('')
          }}
          defaultValue={props.keyword}
        />
        <button type="submit" aria-label="Submit search">
          <ChevronRight size={17} />
        </button>
      </form>
      <div className="feed-context">
        <span>
          <CalendarDays size={13} />{' '}
          {props.mode === 'sample'
            ? 'Sample stories'
            : props.history
              ? 'Published more than 24 hours ago'
              : 'Last 24 hours'}
        </span>
        <span>
          {props.mode === 'sample'
            ? '19 DEC 2026'
            : props.overview
              ? 'Newest first · 1 min refresh'
              : 'Refreshes every minute'}
        </span>
      </div>
      <div
        className="feed-list"
        aria-live="polite"
        aria-busy={props.status === 'loading'}
      >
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
                ? props.history
                  ? 'No archived articles match this search. Try another place or a broader search.'
                  : 'No articles from the past 24 hours match this search. Try another place or a broader search.'
                : props.history
                  ? 'There are no historical sample stories.'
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
                {' '}
                <time className="story-time">
                  {displayTime(story.publishedAt)}
                </time>
                {story.category ? (
                  <span
                    className={`category category-${story.category.toLowerCase()}`}
                  >
                    {story.category}
                  </span>
                ) : (
                  <span
                    className="category category-location"
                    title={
                      story.eventLocation
                        ? `Approximate city location: ${story.eventLocation.name}`
                        : 'Country coverage; a specific event city has not been identified.'
                    }
                  >
                    <MapPin size={12} aria-hidden="true" />
                    <span>
                      {story.eventLocation?.name ??
                        `${countryName(story.country)} coverage`}
                    </span>
                  </span>
                )}
                {story.sample ? (
                  <span>{story.country.toUpperCase()}</span>
                ) : (
                  story.eventLocation && (
                    <span>{countryName(story.eventLocation.countryCode)}</span>
                  )
                )}
              </div>
              <div className="story-content">
                <div className="story-copy">
                  <h3>{story.headline}</h3>
                  <p>
                    {story.summary ??
                      'Open this story to read the available coverage.'}
                  </p>
                </div>
                {story.imageUrl && (
                  <ArticlePreview key={story.imageUrl} url={story.imageUrl} />
                )}
              </div>
              <div className="story-bottom">
                <span>
                  {story.sample && story.city
                    ? story.city.charAt(0).toUpperCase() + story.city.slice(1)
                    : story.coverage[0]?.source}
                </span>
                <span>
                  {story.coverage.length}{' '}
                  {story.coverage.length === 1 ? 'source' : 'sources'}
                  <ChevronRight size={13} />
                </span>
              </div>
            </button>
          ))}
        {props.status === 'ready' && props.error && (
          <p className="pagination-error" role="alert">
            {props.error}
          </p>
        )}
        {!props.overview && props.nextCursor && (
          <button
            className="load-more"
            disabled={props.loadingMore}
            onClick={props.loadMore}
          >
            {props.loadingMore ? 'Loading…' : 'Load more news'}
          </button>
        )}
      </div>
      {!props.overview && !props.embedded && (
        <div className="feed-footer">
          <span className="legend-dot" />
          {props.mode === 'sample'
            ? 'Illustrative stories · sample data'
            : 'City markers show approximate locations'}
        </div>
      )}
    </aside>
  )
}
