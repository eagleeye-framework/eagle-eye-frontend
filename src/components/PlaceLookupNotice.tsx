import { MapPin, RefreshCw } from 'lucide-react'
import type { usePlaceArea } from '../hooks/usePlaceArea'

export function PlaceLookupNotice({
  lookup,
}: {
  lookup: ReturnType<typeof usePlaceArea>
}) {
  if (lookup.status === 'idle' || lookup.chosen?.coordinates) return null
  return (
    <div className="place-lookup-notice" aria-live="polite">
      {lookup.status === 'loading' ? (
        <p>
          <RefreshCw className="spin" size={14} /> Locating {lookup.name}…
        </p>
      ) : lookup.status === 'error' ? (
        <p>
          {lookup.error}{' '}
          <button type="button" onClick={lookup.retry}>
            Retry location
          </button>
        </p>
      ) : lookup.chosen ? (
        <p>Coordinates are unavailable for {lookup.chosen.name}.</p>
      ) : lookup.matches.length === 0 ? (
        <p>
          No matching place found. Check the name or region; the map shows the
          nearest known area.
        </p>
      ) : (
        <>
          <p>Several places match “{lookup.name}”. Choose a map location:</p>
          <div className="place-lookup-choices">
            {lookup.matches.map((place) => (
              <button
                key={place.id}
                type="button"
                disabled={!place.coordinates}
                onClick={() => lookup.choose(place)}
              >
                <MapPin size={15} aria-hidden="true" />
                <span>
                  <strong>{place.name}</strong>
                  <small>
                    {place.context.join(' · ') ||
                      place.countryCode.toUpperCase()}
                    {!place.coordinates && ' · Coordinates unavailable'}
                  </small>
                </span>
              </button>
            ))}
          </div>
          {lookup.hasMore && (
            <p>
              More matches exist. Add or refine a region to narrow the results.
            </p>
          )}
        </>
      )}
    </div>
  )
}
