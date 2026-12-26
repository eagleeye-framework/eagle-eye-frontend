import { useState } from 'react'
import { Archive, Clock3, RefreshCw } from 'lucide-react'
import type { DataMode, FeedQuery, Story } from '../data/types'
import { useFeed } from '../hooks/useFeed'
import { CoverageDetail } from './CoverageDetail'
import { Feed } from './Feed'
import { SectionDialog } from './SectionDialog'

interface Props {
  section: 'latest' | 'history' | 'ongoing'
  mode: DataMode
  selectedStoryId?: string
  placeName?: string
  onStory?: (story: Story) => void
  query: FeedQuery
  onClose: () => void
}

export function NewsDialog({
  section,
  mode,
  query,
  placeName,
  onStory,
  selectedStoryId,
  onClose,
}: Props) {
  if (section !== 'ongoing')
    return (
      <TimelineDialog
        section={section}
        mode={mode}
        query={query}
        placeName={placeName}
        onStory={onStory}
        selectedStoryId={section === 'latest' ? selectedStoryId : undefined}
        onClose={onClose}
      />
    )
  return (
    <SectionDialog
      title="Ongoing events"
      description="Active events and their latest updates."
      eyebrow={
        <>
          <Clock3 size={16} aria-hidden="true" /> ONGOING EVENTS
        </>
      }
      closeLabel="Close ongoing events"
      onClose={onClose}
    >
      <div className="place-dialog-status">
        <Clock3 size={24} aria-hidden="true" />
        <p>In development</p>
      </div>
    </SectionDialog>
  )
}

function TimelineDialog({
  section,
  mode,
  query,
  placeName,
  onStory,
  selectedStoryId,
  onClose,
}: Props) {
  const [keyword, setKeyword] = useState(query.keyword)
  const [selected, setSelected] = useState<string | undefined>(selectedStoryId)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const history = section === 'history'
  const title = history ? 'History' : 'Latest news'
  const feed = useFeed(
    mode,
    { ...query, keyword },
    history ? 'history' : 'current',
  )
  const selectedStory = feed.stories.find((story) => story.id === selected)
  return (
    <SectionDialog
      title={title}
      description={`${placeName ? `${placeName} · ` : ''}${
        history
          ? 'Reports published more than 24 hours ago.'
          : 'Reports published in the last 24 hours.'
      }`}
      eyebrow={
        <>
          <Archive size={16} aria-hidden="true" />{' '}
          {history ? 'NEWS ARCHIVE' : 'LATEST NEWS'}
        </>
      }
      closeLabel={history ? 'Close history' : 'Close latest news'}
      onClose={onClose}
      className="history-dialog"
      actions={
        <button
          type="button"
          className="icon-button"
          aria-label={history ? 'Refresh history' : 'Refresh latest news'}
          onClick={() => {
            setSelected(undefined)
            feed.refresh()
          }}
          disabled={feed.status === 'loading'}
        >
          <RefreshCw
            size={17}
            className={feed.status === 'loading' ? 'spin' : ''}
          />
        </button>
      }
    >
      <Feed
        {...feed}
        history={history}
        embedded
        mode={mode}
        keyword={keyword}
        onKeyword={(value) => {
          setKeyword(value)
          setSelected(undefined)
        }}
        selectedId={selectedStory?.id}
        onSelect={(story) => {
          setSelected(story.id)
          setDetailsOpen(true)
          if (!history) onStory?.(story)
        }}
      />
      {detailsOpen && selectedStory && (
        <CoverageDetail
          coverage={selectedStory.coverage[0]}
          sample={selectedStory.sample}
          onClose={() => setDetailsOpen(false)}
        />
      )}
    </SectionDialog>
  )
}
