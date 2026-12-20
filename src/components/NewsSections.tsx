import {
  Archive,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock3,
} from 'lucide-react'

const sections = [
  { id: 'ongoing', label: 'Ongoing events', icon: Clock3 },
  { id: 'history', label: 'History', icon: Archive },
] as const

export function NewsSections({ onAboutPlace }: { onAboutPlace: () => void }) {
  return (
    <section className="sidebar-sections" aria-label="More sections">
      {sections.map(({ id, label, icon: Icon }) => (
        <details key={id}>
          <summary>
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
            <ChevronDown
              className="section-chevron"
              size={15}
              aria-hidden="true"
            />
          </summary>
          <p>In development</p>
        </details>
      ))}
      <button
        type="button"
        className="about-place-button"
        aria-haspopup="dialog"
        onClick={onAboutPlace}
      >
        <BookOpen size={17} aria-hidden="true" />
        <span>About this place</span>
        <ChevronRight
          className="section-chevron"
          size={15}
          aria-hidden="true"
        />
      </button>
    </section>
  )
}
