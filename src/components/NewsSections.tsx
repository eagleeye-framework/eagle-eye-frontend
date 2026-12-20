import { Archive, BookOpen, Clock3, Newspaper, TrendingUp } from 'lucide-react'

export type NewsSection = 'top' | 'ongoing' | 'latest' | 'history' | 'place'

const sections = [
  { id: 'top', label: 'Top news', icon: TrendingUp },
  { id: 'ongoing', label: 'Ongoing events', icon: Clock3 },
  { id: 'latest', label: 'Latest news', icon: Newspaper },
  { id: 'history', label: 'History', icon: Archive },
  { id: 'place', label: 'About the place', icon: BookOpen },
] as const

export function NewsSections({
  active,
  onChange,
}: {
  active: NewsSection
  onChange: (section: NewsSection) => void
}) {
  return (
    <nav className="news-sections" aria-label="News sections">
      {sections.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={active === id}
          onClick={() => onChange(id)}
        >
          <Icon size={17} aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  )
}

export function DevelopmentSection({
  section,
}: {
  section: Exclude<NewsSection, 'latest'>
}) {
  const { label, icon: Icon } = sections.find(({ id }) => id === section)!
  return (
    <section className="development-section" aria-labelledby="section-title">
      <span className="development-icon" aria-hidden="true">
        <Icon size={30} strokeWidth={1.5} />
      </span>
      <h2 id="section-title">
        {section === 'place' ? 'Know more about the place' : label}
      </h2>
      <p>In development</p>
    </section>
  )
}
