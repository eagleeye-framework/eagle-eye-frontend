import { MapPin, RotateCcw } from 'lucide-react'
import { cities, countries, gatewayCountryIds, regions } from '../data/areas'
import type { Selection } from '../data/types'
import { AreaSearch } from './AreaSearch'

interface Props {
  sample: boolean
  selection: Selection
  onChange: (selection: Selection) => void
  onReset: () => void
}

export function AreaSelectors({ selection, sample, onChange, onReset }: Props) {
  const countryRegions = regions.filter(
    (area) => area.parent === selection.country,
  )
  const regionIds = new Set(countryRegions.map((area) => area.id))
  const countryCities = cities.filter((area) =>
    regionIds.has(area.parent ?? ''),
  )
  return (
    <div className="area-bar">
      <MapPin className="area-pin" size={19} aria-hidden="true" />
      <div className="area-selects">
        <AreaSearch
          key={`country-${selection.country}`}
          label="Country"
          value={selection.country}
          areas={
            sample
              ? countries
              : countries.filter((area) => gatewayCountryIds.includes(area.id))
          }
          onSelect={(country) => onChange({ country, region: '', city: '' })}
        />
        <AreaSearch
          key={`region-${selection.country}-${selection.region}`}
          label="Region"
          value={selection.region}
          areas={countryRegions}
          disabled={!selection.country}
          allowCustom
          onSelect={(region) => onChange({ ...selection, region, city: '' })}
        />
        <AreaSearch
          key={`city-${selection.country}-${selection.region}-${selection.city}`}
          label="City"
          value={selection.city}
          areas={
            selection.region
              ? countryCities.filter((area) => area.parent === selection.region)
              : countryCities
          }
          disabled={!selection.country}
          allowCustom
          onSelect={(city) => {
            const match = countryCities.find((area) => area.id === city)
            onChange({
              ...selection,
              region: match?.parent ?? selection.region,
              city,
            })
          }}
        />
      </div>
      <button className="reset-button" onClick={onReset}>
        <RotateCcw size={15} />
        <span>Global view</span>
      </button>
    </div>
  )
}
