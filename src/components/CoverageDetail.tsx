import { ExternalLink, Newspaper } from 'lucide-react'
import { SectionDialog } from './SectionDialog'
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
    <SectionDialog
      title={coverage.headline}
      description={`${coverage.source} · ${displayTime(coverage.publishedAt)}`}
      eyebrow={
        <>
          <Newspaper size={16} aria-hidden="true" />{' '}
          {sample ? 'Sample coverage' : 'Original coverage'}
        </>
      }
      closeLabel="Close coverage details"
      contentLabel="Coverage details"
      className="story-dialog"
      onClose={onClose}
    >
      <div className="coverage-content">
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
      </div>
    </SectionDialog>
  )
}
