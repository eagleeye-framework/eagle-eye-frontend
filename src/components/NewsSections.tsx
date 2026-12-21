import { Archive, BookOpen, ChevronRight, Clock3 } from 'lucide-react'

interface Props {
  onHistory: () => void
  onOngoing: () => void
  onAboutPlace: () => void
}

export function NewsSections({ onHistory, onOngoing, onAboutPlace }: Props) {
  const sections = [
    { label: 'Ongoing events', icon: Clock3, onClick: onOngoing },
    { label: 'History', icon: Archive, onClick: onHistory },
    { label: 'About this place', icon: BookOpen, onClick: onAboutPlace },
  ]
  return (
    <section className="sidebar-sections" aria-label="More sections">
      {sections.map(({ label, icon: Icon, onClick }) => (
        <button
          key={label}
          type="button"
          className="about-place-button"
          aria-haspopup="dialog"
          onClick={onClick}
        >
          <Icon size={17} aria-hidden="true" />
          <span>{label}</span>
          <ChevronRight
            className="section-chevron"
            size={15}
            aria-hidden="true"
          />
        </button>
      ))}
    </section>
  )
}
