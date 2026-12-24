import { Archive, BookOpen, Clock3, MapPin, Newspaper } from 'lucide-react'

interface Props {
  placeName: string
  scope: string
  onLatest: () => void
  onHistory: () => void
  onOngoing: () => void
  onAboutPlace: () => void
}

export function NewsSections({
  placeName,
  scope,
  onLatest,
  onHistory,
  onOngoing,
  onAboutPlace,
}: Props) {
  return (
    <section
      className="location-context"
      aria-label={`${placeName} information`}
    >
      <div className="location-context-heading">
        <span className="location-context-icon">
          <MapPin size={20} aria-hidden="true" />
        </span>
        <div>
          <span className="eyebrow">{scope}</span>
          <h2>{placeName}</h2>
        </div>
      </div>
      <div className="location-actions">
        <button type="button" aria-haspopup="dialog" onClick={onLatest}>
          <Newspaper size={16} aria-hidden="true" /> Latest news
        </button>
        <button type="button" aria-haspopup="dialog" onClick={onAboutPlace}>
          <BookOpen size={16} aria-hidden="true" /> About this place
        </button>
        <button type="button" aria-haspopup="dialog" onClick={onHistory}>
          <Archive size={16} aria-hidden="true" /> History
        </button>
      </div>
      <button
        className="location-ongoing"
        aria-label="Ongoing events"
        type="button"
        aria-haspopup="dialog"
        onClick={onOngoing}
      >
        <Clock3 size={14} aria-hidden="true" /> Ongoing events
        <span>In development</span>
      </button>
    </section>
  )
}
