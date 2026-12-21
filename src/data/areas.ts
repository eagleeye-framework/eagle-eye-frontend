import { polishRegions, polishCities } from './poland'
import type { Area, Selection } from './types'

export const gatewayCountryIds: readonly string[] = ['pl', 'it']

export const countries: Area[] = [
  { id: 'pt', name: 'Portugal', center: [-8.05, 39.6], zoom: 5.7 },
  {
    id: 'pl',
    name: 'Poland',
    aliases: ['Polska'],
    center: [19.1, 52.1],
    zoom: 5.5,
  },
  {
    id: 'it',
    name: 'Italy',
    aliases: ['Italia'],
    center: [12.5, 42],
    zoom: 5.2,
  },
]

export const regions: Area[] = [
  {
    id: 'porto-district',
    name: 'Porto District',
    parent: 'pt',
    center: [-8.3, 41.22],
    zoom: 8.3,
  },
  {
    id: 'lisbon-district',
    name: 'Lisbon District',
    parent: 'pt',
    center: [-9.1, 38.85],
    zoom: 8.3,
  },
  ...polishRegions,
  { id: 'lazio', name: 'Lazio', parent: 'it', center: [12.6, 41.9], zoom: 8.3 },
]

export const cities: Area[] = [
  {
    id: 'porto',
    name: 'Porto',
    parent: 'porto-district',
    center: [-8.611, 41.145],
    zoom: 14.2,
  },
  {
    id: 'lisbon',
    name: 'Lisbon',
    parent: 'lisbon-district',
    center: [-9.139, 38.722],
    zoom: 12.7,
  },
  ...polishCities,
  {
    id: 'rome',
    name: 'Rome',
    parent: 'lazio',
    center: [12.496, 41.903],
    zoom: 12.7,
  },
]

export const globalSelection: Selection = { country: '', region: '', city: '' }
export const globalView: Area = {
  id: 'global',
  name: 'Global overview',
  center: [-20, 25],
  zoom: 1.65,
}

export function selectedArea(selection: Selection): Area {
  const countryRegions = regions.filter(
    (area) => area.parent === selection.country,
  )
  const regionIds = new Set(countryRegions.map((area) => area.id))
  return (
    cities.find(
      (area) =>
        area.id === selection.city &&
        regionIds.has(area.parent ?? '') &&
        (!selection.region || area.parent === selection.region),
    ) ??
    countryRegions.find((area) => area.id === selection.region) ??
    countries.find((area) => area.id === selection.country) ??
    globalView
  )
}
