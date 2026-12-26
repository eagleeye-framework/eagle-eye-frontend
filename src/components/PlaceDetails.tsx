import { useEffect, useState } from 'react'
import { BookOpen } from 'lucide-react'
import { SectionDialog } from './SectionDialog'
import { PlaceImage } from './PlaceImage'
import { fetchPlaces } from '../data/places'
import type { RegistryPlace } from '../data/places'
import { externalUrl, fetchPlaceInformation } from '../data/placeInformation'
import type { PlaceInformation } from '../data/placeInformation'
import type { DataMode, Selection } from '../data/types'

export function PlaceDetails({
  placeName,
  mode,
  selection,
  place,
  onClose,
}: {
  placeName?: string
  mode: DataMode
  selection: Selection
  place?: RegistryPlace
  onClose: () => void
}) {
  const [result, setResult] = useState<PlaceInformation | null>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const country = selection.country
  const isCountry = !selection.city && !selection.region
  useEffect(() => {
    setResult(undefined)
    setError('')
    if (mode !== 'gateway' || !country || (!place && !isCountry)) {
      setResult(null)
      return
    }
    const controller = new AbortController()
    void (async () => {
      let id = place?.id
      if (!id) {
        const lookup = await fetchPlaces(
          country,
          placeName ?? country,
          'COUNTRY',
          undefined,
          controller.signal,
        )
        if (lookup.matches.length !== 1 || lookup.hasMore) return null
        id = lookup.matches[0].id
      }
      return fetchPlaceInformation(id, country, controller.signal)
    })()
      .then((data) => {
        if (!controller.signal.aborted) setResult(data)
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setError(
            failure instanceof Error
              ? failure.message
              : 'Place information is unavailable.',
          )
      })
    return () => controller.abort()
  }, [country, isCountry, mode, place?.id, placeName, attempt, place])

  return (
    <SectionDialog
      title={placeName ?? 'Know more about the place'}
      description="An encyclopedia overview of the selected place."
      eyebrow={
        <>
          <BookOpen size={16} aria-hidden="true" /> ABOUT THIS PLACE
        </>
      }
      closeLabel="Close place information"
      onClose={onClose}
    >
      {error ? (
        <div role="alert" className="place-dialog-status">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Try again
          </button>
        </div>
      ) : result === undefined ? (
        <p role="status" className="place-dialog-status">
          Loading place information…
        </p>
      ) : !result || result.sections.length === 0 ? (
        <p role="status" className="place-dialog-status">
          No verified overview is available for this place yet.
        </p>
      ) : (
        <div className="place-information" lang={result.language}>
          {result.image && (
            <PlaceImage
              key={result.image.url}
              image={result.image}
              placeName={result.name}
            />
          )}
          {result.sections.map((section, index) => (
            <section key={`${section.type}:${index}`}>
              <h3>{section.title}</h3>
              {section.text
                .split(/\n+/)
                .filter(Boolean)
                .map((text, paragraph) => (
                  <p key={paragraph}>{text}</p>
                ))}
            </section>
          ))}
          <footer
            className="place-information-sources"
            aria-label="Sources and attribution"
          >
            {result.sources.map((source) => (
              <p key={source.id}>
                {externalUrl(source.url) ? (
                  <a
                    href={externalUrl(source.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {source.title} · {source.provider}
                  </a>
                ) : (
                  <span>
                    {source.title} · {source.provider}
                  </span>
                )}
                {source.attributionText && (
                  <span>{source.attributionText}</span>
                )}
                {source.licenseName &&
                  (externalUrl(source.licenseUrl) ? (
                    <a
                      href={externalUrl(source.licenseUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {source.licenseName}
                    </a>
                  ) : (
                    <span>{source.licenseName}</span>
                  ))}
              </p>
            ))}
          </footer>
        </div>
      )}
    </SectionDialog>
  )
}
