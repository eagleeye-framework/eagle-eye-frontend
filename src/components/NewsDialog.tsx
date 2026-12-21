import { useState } from 'react'
import { Archive, Clock3, RefreshCw } from 'lucide-react'
import type { DataMode, FeedQuery, Story } from '../data/types'
import { useFeed } from '../hooks/useFeed'
import { CoverageDetail } from './CoverageDetail'
import { Feed } from './Feed'
import { SectionDialog } from './SectionDialog'

interface Props {
  section: 'history' | 'ongoing'
  mode: DataMode
  query: FeedQuery
  onClose: () => void
}

export function NewsDialog({ section, mode, query, onClose }: Props) {
  if (section === 'history')
    return <HistoryDialog mode={mode} query={query} onClose={onClose} />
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

function HistoryDialog({ mode, query, onClose }: Omit<Props, 'section'>) {
  const [keyword, setKeyword] = useState(query.keyword)
  const [selected, setSelected] = useState<Story>()
  const feed = useFeed(mode, { ...query, keyword }, 'history')
  const selectedStory = feed.stories.find((story) => story.id === selected?.id)
  return (
    <SectionDialog
      title="History"
      description="Reports published more than 24 hours ago."
      eyebrow={
        <>
          <Archive size={16} aria-hidden="true" /> NEWS ARCHIVE
        </>
      }
      closeLabel="Close history"
      onClose={onClose}
      className="history-dialog"
      actions={
        <button
          type="button"
          className="icon-button"
          aria-label="Refresh history"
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
        history
        embedded
        mode={mode}
        keyword={keyword}
        onKeyword={(value) => {
          setKeyword(value)
          setSelected(undefined)
        }}
        selectedId={selectedStory?.id}
        onSelect={setSelected}
      />
      {selectedStory && (
        <CoverageDetail
          coverage={selectedStory.coverage[0]}
          sample={selectedStory.sample}
          onClose={() => setSelected(undefined)}
        />
      )}
    </SectionDialog>
  )
}
