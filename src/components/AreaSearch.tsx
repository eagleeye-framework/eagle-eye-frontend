import { useId, useState } from 'react'
import { Search } from 'lucide-react'
import type { Area } from '../data/types'

export function normalizeAreaName(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[łŁ]/g, 'l')
    .toLocaleLowerCase()
    .replace(/[-‐‑\s]+/g, ' ')
    .trim()
}

interface Props {
  label: string
  value: string
  areas: Area[]
  disabled?: boolean
  allowCustom?: boolean
  onSelect: (value: string) => void
}

export function AreaSearch({
  label,
  value,
  areas,
  disabled,
  allowCustom,
  onSelect,
}: Props) {
  const id = useId()
  const selected = areas.find((area) => area.id === value)
  const [draft, setDraft] = useState(selected?.name ?? value)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [error, setError] = useState('')
  const search = normalizeAreaName(draft)
  const matches = areas
    .filter((area) =>
      [area.name, area.id, ...(area.aliases ?? [])].some((name) =>
        normalizeAreaName(name).includes(search),
      ),
    )
    .slice(0, 10)

  const choose = (next: string) => {
    setDraft(areas.find((area) => area.id === next)?.name ?? next)
    setError('')
    setOpen(false)
    setActive(-1)
    onSelect(next)
  }
  const submit = () => {
    const match = areas.find((area) =>
      [area.name, area.id, ...(area.aliases ?? [])].some(
        (name) => normalizeAreaName(name) === search,
      ),
    )
    if (!search) choose('')
    else if (match) choose(match.id)
    else if (allowCustom) choose(draft.trim())
    else {
      setError('Choose a configured country from the suggestions.')
      setOpen(true)
    }
  }

  return (
    <div className="area-select area-search">
      <label htmlFor={id}>{label}</label>
      <div className="area-search-input">
        <input
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          placeholder={`Search ${label.toLowerCase()}…`}
          value={draft}
          disabled={disabled}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-options`}
          aria-activedescendant={
            open && active >= 0 ? `${id}-option-${active}` : undefined
          }
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onClick={() => setOpen(true)}
          onFocus={(event) => {
            event.target.select()
            setOpen(true)
          }}
          onBlur={() => {
            setActive(-1)
            setOpen(false)
            setDraft(selected?.name ?? value)
            setError('')
          }}
          onChange={(event) => {
            setDraft(event.target.value)
            setOpen(true)
            setActive(-1)
            setError('')
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setOpen(true)
              setActive((index) => Math.min(index + 1, matches.length - 1))
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setOpen(true)
              setActive((index) => Math.max(index - 1, -1))
            } else if (event.key === 'Enter') {
              event.preventDefault()
              if (open && active >= 0 && matches[active])
                choose(matches[active].id)
              else submit()
            } else if (event.key === 'Escape') {
              setOpen(false)
              setActive(-1)
              setDraft(selected?.name ?? value)
            }
          }}
        />
        <Search size={15} aria-hidden="true" />
      </div>
      {open && (
        <div
          className="area-suggestions"
          id={`${id}-options`}
          role="listbox"
          aria-label={`${label} suggestions`}
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose('')}
          >
            All{' '}
            {label === 'Country'
              ? 'countries'
              : label === 'City'
                ? 'cities'
                : 'regions'}
          </button>
          {matches.map((area, index) => (
            <button
              type="button"
              key={area.id}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={value === area.id}
              className={index === active ? 'highlighted' : ''}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(area.id)}
            >
              {area.name}
            </button>
          ))}
          {allowCustom &&
            search &&
            !areas.some((area) => normalizeAreaName(area.name) === search) && (
              <button
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(event) => event.preventDefault()}
                onClick={submit}
              >
                Search for “{draft.trim()}”
              </button>
            )}
          {!allowCustom && matches.length === 0 && (
            <p>No configured country matches.</p>
          )}
        </div>
      )}
      {error && (
        <span className="area-search-error" role="alert" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  )
}
