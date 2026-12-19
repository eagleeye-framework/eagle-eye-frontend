import { ChevronDown, MapPin, RotateCcw } from 'lucide-react'
import { cities, countries, regions } from '../data/areas'
import type { Selection } from '../data/types'

interface Props {
  selection: Selection
  onChange: (selection: Selection) => void
  onReset: () => void
}

export function AreaSelectors({ selection, onChange, onReset }: Props) {
  return (
    <div className="area-bar">
      <MapPin className="area-pin" size={19} aria-hidden="true" />
      <div className="area-selects">
        <label className="area-select">
          <span>Country</span>
          <select
            aria-label="Country"
            value={selection.country}
            onChange={(event) =>
              onChange({ country: event.target.value, region: '', city: '' })
            }
          >
            <option value="">All countries</option>
            {countries.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
        <label className="area-select">
          <span>Region</span>
          <select
            aria-label="Region"
            value={selection.region}
            disabled={!selection.country}
            onChange={(event) =>
              onChange({ ...selection, region: event.target.value, city: '' })
            }
          >
            <option value="">All regions</option>
            {regions
              .filter((area) => area.parent === selection.country)
              .map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
        <label className="area-select">
          <span>City</span>
          <select
            aria-label="City"
            value={selection.city}
            disabled={!selection.region}
            onChange={(event) =>
              onChange({ ...selection, city: event.target.value })
            }
          >
            <option value="">All cities</option>
            {cities
              .filter((area) => area.parent === selection.region)
              .map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
      </div>
      <button className="reset-button" onClick={onReset}>
        <RotateCcw size={15} /> <span>Global view</span>
      </button>
    </div>
  )
}
