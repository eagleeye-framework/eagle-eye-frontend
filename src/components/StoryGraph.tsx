import { Network, Radio } from 'lucide-react'
import type { Coverage, Story } from '../data/types'

export function StoryGraph({
  story,
  selectedCoverage,
  onCoverage,
}: {
  story?: Story
  selectedCoverage?: Coverage
  onCoverage: (coverage: Coverage) => void
}) {
  if (!story)
    return (
      <div className="graph-empty">
        <Network size={40} strokeWidth={1} />
        <h2>A different view of the story</h2>
        <p>Select a signal to explore its coverage connections.</p>
      </div>
    )
  const positions = [
    [76, 24],
    [77, 73],
    [24, 74],
    [24, 24],
  ]
  return (
    <div className="story-graph" role="region" aria-label="Story graph">
      <div className="graph-title">
        <span className="eyebrow">CONNECTED PERSPECTIVES</span>
        <h2>One story. A wider view.</h2>
        <p>
          {story.sample
            ? 'Illustrative coverage connections'
            : 'Available coverage for this observation'}
        </p>
      </div>
      <svg
        className="graph-connections"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {story.coverage.map((coverage, index) => {
          const [x, y] = positions[index % positions.length]
          return (
            <path
              key={coverage.id}
              d={`M 50 50 Q 50 ${y} ${x} ${y}`}
              vectorEffect="non-scaling-stroke"
            />
          )
        })}
      </svg>
      <div className="graph-epicenter">
        <span className="graph-pulse">
          <Radio size={25} />
        </span>
        <span className="eyebrow">SELECTED STORY</span>
        <h3>{story.headline}</h3>
      </div>
      {story.coverage.map((coverage, index) => {
        const [x, y] = positions[index % positions.length]
        return (
          <button
            key={coverage.id}
            className={`graph-node ${selectedCoverage?.id === coverage.id ? 'active' : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            onClick={() => onCoverage(coverage)}
            aria-label={`Read coverage: ${coverage.headline}`}
          >
            <span className="graph-source">
              <span />
              {coverage.source.replace(' · sample', '')}
            </span>
            <strong>{coverage.headline}</strong>
          </button>
        )
      })}
      <div className="graph-caption">
        <span className="legend-dot" />
        {story.coverage.length} connected{' '}
        {story.coverage.length === 1 ? 'source' : 'sources'}
        {!story.sample && ' · related-story grouping awaits implementation'}
      </div>
    </div>
  )
}
