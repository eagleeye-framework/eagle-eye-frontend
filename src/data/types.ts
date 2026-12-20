export type Coordinates = [longitude: number, latitude: number]

export interface Coverage {
  id: string
  headline: string
  source: string
  publishedAt?: string
  summary?: string
  url?: string
  coordinates?: Coordinates
}

export interface Story {
  id: string
  headline: string
  category:
    'Environment' | 'Infrastructure' | 'Community' | 'Transport' | 'World'
  country: string
  region?: string
  city?: string
  coordinates?: Coordinates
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

export interface Area {
  aliases?: string[]
  id: string
  name: string
  center: Coordinates
  zoom: number
  parent?: string
}
