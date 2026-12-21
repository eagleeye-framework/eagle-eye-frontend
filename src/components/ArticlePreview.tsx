import { useState } from 'react'

/** Optional source-supplied preview; unavailable images leave an ordinary text card. */
export function ArticlePreview({ url }: { url: string }) {
  const [unavailable, setUnavailable] = useState(false)
  if (unavailable) return null
  return (
    <img
      className="story-image"
      src={url}
      alt=""
      width={92}
      height={76}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setUnavailable(true)}
    />
  )
}
