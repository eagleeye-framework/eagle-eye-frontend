export type Coordinates = [longitude: number, latitude: number]

export interface EventLocation {
  placeId: string
  name: string
  countryCode: string
  coordinates: Coordinates
  precision: 'CITY_CENTER'
  evidence: { field: 'TITLE' | 'DESCRIPTION'; ruleId: string; text: string }
}

export interface Coverage {
  id: string
  headline: string
  source: string
  publishedAt?: string
  summary?: string
  url?: string
  coordinates?: Coordinates
  eventLocation?: EventLocation
}

export interface Story {
  id: string
  headline: string
  category?:
    'Environment' | 'Infrastructure' | 'Community' | 'Transport' | 'World'
  country: string
  region?: string
  city?: string
  coordinates?: Coordinates
  eventLocation?: EventLocation
  imageUrl?: string
  summary?: string
  publishedAt?: string
  coverage: Coverage[]
  sample: boolean
}

export interface Selection {
  country: string
  region: string
  city: string
}
export interface FeedQuery extends Selection {
  keyword: string
}
export interface FeedPage {
  stories: Story[]
  nextCursor: string | null
}
export type DataMode = 'sample' | 'gateway'
export type FeedView = 'current' | 'history'

export interface Area {
  aliases?: string[]
  id: string
  name: string
  center: Coordinates
  zoom: number
  parent?: string
}
