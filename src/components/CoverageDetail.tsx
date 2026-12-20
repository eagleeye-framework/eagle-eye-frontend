import { ExternalLink, X } from 'lucide-react'
import type { Coverage } from '../data/types'

export function displayTime(value?: string) {
  if (!value) return 'Time not provided'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
      }).format(date) + ' UTC'
}

export function CoverageDetail({
  coverage,
  sample,
  onClose,
}: {
  coverage: Coverage
  sample: boolean
  onClose: () => void
}) {
  return (
    <section className="coverage-detail" aria-label="Coverage details">
      <div className="detail-top">
        <span className="eyebrow">
          {sample ? 'Sample coverage' : 'Original coverage'}
        </span>
        <button
          className="icon-button"
          aria-label="Close coverage details"
          onClick={onClose}
        >
          <X size={17} />
        </button>
      </div>
      <h3>{coverage.headline}</h3>
      <div className="detail-source">
        {coverage.source}
        <span>{displayTime(coverage.publishedAt)}</span>
      </div>
      {coverage.summary && <p>{coverage.summary}</p>}
      {coverage.eventLocation && (
        <div className="location-note" role="note">
          <strong>Approximate city location</strong>
          <p>
            {coverage.eventLocation.name},{' '}
            {coverage.eventLocation.countryCode.toUpperCase()} · GeoNames city
            center
          </p>
          <span>Possible event city, not an exact incident address.</span>
          <details>
            <summary>Why this location?</summary>
            <p>
              Matched in the{' '}
              {coverage.eventLocation.evidence.field.toLowerCase()}:
            </p>
            <blockquote>{coverage.eventLocation.evidence.text}</blockquote>
          </details>
        </div>
      )}
      {coverage.url && (
        <a
          className="article-link"
          href={coverage.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read original article <ExternalLink size={14} />
        </a>
      )}
    </section>
  )
}
