import type { Story } from './types'

// Fictional observations and coverage locations for interaction testing.
// Dates are fixed sample timestamps, never a claim of live reporting.
export const sampleStories: Story[] = [
  {
    id: 'porto-river',
    headline: 'Porto opens a new chapter along the Douro riverfront',
    category: 'Community',
    country: 'pt',
    region: 'porto-district',
    city: 'porto',
    coordinates: [-8.6131, 41.1407],
    publishedAt: '2026-12-19T14:32:00Z',
    sample: true,
    summary:
      'A sample story about public space, local businesses and life along the Ribeira waterfront. Explore how multiple reports connect to one place.',
    coverage: [
      {
        id: 'river-local',
        headline: 'A waterfront made for the people who live here',
        source: 'Porto Dispatch · sample',
        publishedAt: '2026-12-19T14:32:00Z',
        summary:
          'Residents and local businesses discuss a proposed riverside public-space programme in this fictional report.',
        coordinates: [-8.6088, 41.1448],
      },
      {
        id: 'river-city',
        headline: 'What changes around Praça da Ribeira',
        source: 'City Wire · sample',
        publishedAt: '2026-12-19T14:18:00Z',
        summary:
          'An illustrative breakdown of pedestrian access, public seating and connections to the old town.',
        coordinates: [-8.6195, 41.1454],
      },
      {
        id: 'river-environment',
        headline: 'Keeping the Douro at the heart of the conversation',
        source: 'Atlantic Desk · sample',
        publishedAt: '2026-12-19T13:56:00Z',
        summary:
          'This sample environmental perspective connects river health with the design of the waterfront.',
        coordinates: [-8.6063, 41.1388],
      },
    ],
  },
  {
    id: 'porto-mobility',
    headline: 'A more connected city, one tram stop at a time',
    category: 'Transport',
    country: 'pt',
    region: 'porto-district',
    city: 'porto',
    coordinates: [-8.6105, 41.1455],
    publishedAt: '2026-12-19T13:46:00Z',
    sample: true,
    summary:
      'An illustrative look at connections between São Bento, neighbourhood streets and the wider public-transport network.',
    coverage: [
      {
        id: 'mobility-local',
        headline: 'Neighbourhood connections take centre stage',
        source: 'City Wire · sample',
        publishedAt: '2026-12-19T13:46:00Z',
        summary:
          'Fictional coverage of a mobility consultation near São Bento.',
        coordinates: [-8.6163, 41.1487],
      },
      {
        id: 'mobility-access',
        headline: 'An accessible route through the historic centre',
        source: 'Porto Dispatch · sample',
        publishedAt: '2026-12-19T13:20:00Z',
        coordinates: [-8.605, 41.1497],
      },
    ],
  },
  {
    id: 'porto-gardens',
    headline: 'Neighbourhood gardens bring a little more green to Porto',
    category: 'Environment',
    country: 'pt',
    region: 'porto-district',
    city: 'porto',
    coordinates: [-8.6255, 41.1485],
    publishedAt: '2026-12-19T12:15:00Z',
    sample: true,
    summary:
      'Sample reporting on community gardens and shared outdoor spaces near the city centre.',
    coverage: [
      {
        id: 'garden-local',
        headline: 'Small gardens, shared spaces',
        source: 'Atlantic Desk · sample',
        publishedAt: '2026-12-19T12:15:00Z',
        summary: 'An illustrative community-led gardening project.',
        coordinates: [-8.631, 41.1502],
      },
    ],
  },
  {
    id: 'lisbon-water',
    headline: 'Lisbon looks to the water for a cooler, greener future',
    category: 'Environment',
    country: 'pt',
    region: 'lisbon-district',
    city: 'lisbon',
    coordinates: [-9.139, 38.722],
    publishedAt: '2026-12-19T11:40:00Z',
    sample: true,
    summary:
      'A fictional city-planning story about shade, public space and the river.',
    coverage: [
      {
        id: 'lisbon-local',
        headline: 'Designing places to pause along the Tagus',
        source: 'Atlantic Desk · sample',
        publishedAt: '2026-12-19T11:40:00Z',
      },
    ],
  },
  {
    id: 'katowice-city',
    headline: 'Community spaces connect the heart of Katowice',
    category: 'Community',
    country: 'pl',
    region: 'silesia',
    city: 'katowice',
    coordinates: [19.023, 50.259],
    publishedAt: '2026-12-19T11:05:00Z',
    sample: true,
    summary:
      'Sample local reporting from Silesia, included to demonstrate cross-country exploration.',
    coverage: [
      {
        id: 'katowice-local',
        headline: 'A closer look at the city centre',
        source: 'City Wire · sample',
        publishedAt: '2026-12-19T11:05:00Z',
      },
    ],
  },
  {
    id: 'rome-heritage',
    headline: 'Rome balances everyday city life with living heritage',
    category: 'Infrastructure',
    country: 'it',
    region: 'lazio',
    city: 'rome',
    coordinates: [12.496, 41.903],
    publishedAt: '2026-12-19T10:28:00Z',
    sample: true,
    summary:
      'A fictional report exploring public access and neighbourhood connections in the historic city.',
    coverage: [
      {
        id: 'rome-local',
        headline: 'New perspectives on familiar streets',
        source: 'City Wire · sample',
        publishedAt: '2026-12-19T10:28:00Z',
      },
    ],
  },
]
