import type { EventLocation } from './types'

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

export function readEventLocation(value: unknown): EventLocation | undefined {
  const location = object(value)
  const evidence = object(location.evidence)
  const { latitude, longitude } = location
  if (
    location.precision !== 'CITY_CENTER' ||
    typeof latitude !== 'number' ||
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    typeof longitude !== 'number' ||
    !Number.isFinite(longitude) ||
    Math.abs(longitude) > 180 ||
    typeof location.placeId !== 'string' ||
    !location.placeId.trim() ||
    typeof location.name !== 'string' ||
    !location.name.trim() ||
    typeof location.countryCode !== 'string' ||
    !/^[a-z]{2}$/i.test(location.countryCode) ||
    (evidence.field !== 'TITLE' && evidence.field !== 'DESCRIPTION') ||
    typeof evidence.ruleId !== 'string' ||
    !evidence.ruleId.trim() ||
    typeof evidence.text !== 'string' ||
    !evidence.text.trim()
  )
    return undefined
  return {
    placeId: location.placeId,
    name: location.name,
    countryCode: location.countryCode.toLowerCase(),
    coordinates: [longitude, latitude],
    precision: 'CITY_CENTER',
    evidence: {
      field: evidence.field as 'TITLE' | 'DESCRIPTION',
      ruleId: evidence.ruleId,
      text: evidence.text,
    },
  }
}
