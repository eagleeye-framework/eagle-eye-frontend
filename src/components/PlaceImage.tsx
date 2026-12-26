import { useState } from 'react'
import { externalUrl } from '../data/placeInformation'
import type { PlaceImage as PlaceImageData } from '../data/placeInformation'

export function PlaceImage({
  image,
  placeName,
}: {
  image: PlaceImageData
  placeName: string
}) {
  const [failed, setFailed] = useState(false)
  const url = externalUrl(image.url)
  if (!url || failed) return null
  const sourceUrl = externalUrl(image.sourceUrl)
  const licenseUrl = externalUrl(image.licenseUrl)
  const credits = [
    ...new Set(
      [image.artist, image.credit, image.attributionText].filter(
        (text): text is string => typeof text === 'string' && !!text.trim(),
      ),
    ),
  ]
  return (
    <figure className="place-image">
      <img
        src={url}
        alt={image.altText?.trim() || placeName}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
      {(credits.length > 0 || sourceUrl || image.licenseName) && (
        <figcaption>
          {credits.length > 0 && <span>{credits.join(' · ')}</span>}
          <span className="place-image-links">
            {sourceUrl && (
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                Image source
              </a>
            )}
            {image.licenseName &&
              (licenseUrl ? (
                <a href={licenseUrl} target="_blank" rel="noopener noreferrer">
                  {image.licenseName}
                </a>
              ) : (
                <span>{image.licenseName}</span>
              ))}
          </span>
        </figcaption>
      )}
    </figure>
  )
}
