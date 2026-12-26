import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchFeed } from '../data/adapter'
import { isPublicationInView } from '../data/recency'
import type { DataMode, FeedQuery, FeedView, Story } from '../data/types'

export function useFeed(
  mode: DataMode,
  query: FeedQuery,
  view: FeedView = 'current',
) {
  const [stories, setStories] = useState<Story[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [revision, setRevision] = useState(0)
  const [now, setNow] = useState(Date.now)
  const pageActive = useRef<AbortController | null>(null)
  const queryKey = JSON.stringify(query)
  const loaded = useRef<string | null>(null)
  const paged = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    pageActive.current?.abort()
    pageActive.current = null
    paged.current = false
    const key = JSON.stringify([mode, view, queryKey])
    if (loaded.current !== key) {
      loaded.current = null
      setStories([])
      setStatus('loading')
    }
    setError('')
    setNextCursor(null)
    setLoadingMore(false)
    void fetchFeed(
      mode,
      JSON.parse(queryKey) as FeedQuery,
      null,
      controller.signal,
      view,
    )
      .then((page) => {
        if (controller.signal.aborted) return
        setNow(Date.now())
        loaded.current = key
        setStories(page.stories)
        setNextCursor(page.nextCursor)
        setStatus('ready')
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return
        setError(
          failure instanceof Error
            ? failure.message
            : 'Unable to load the feed.',
        )
        loaded.current = null
        setStatus('error')
      })
    return () => {
      controller.abort()
      pageActive.current?.abort()
    }
  }, [mode, queryKey, view, revision])

  useEffect(() => {
    if (mode !== 'gateway') return
    const timer = window.setInterval(() => {
      setNow(Date.now())
      if (!document.hidden && !paged.current && !pageActive.current)
        setRevision((value) => value + 1)
    }, 60_000)
    return () => clearInterval(timer)
  }, [mode, queryKey, view])

  const refresh = useCallback(() => setRevision((value) => value + 1), [])
  const loadMore = async () => {
    if (!nextCursor || pageActive.current) return
    const controller = new AbortController()
    pageActive.current = controller
    setLoadingMore(true)
    setError('')
    try {
      const page = await fetchFeed(
        mode,
        query,
        nextCursor,
        controller.signal,
        view,
      )
      if (controller.signal.aborted) return
      paged.current = true
      setNow(Date.now())
      setStories((current) => [...current, ...page.stories])
      setNextCursor(page.nextCursor)
    } catch (failure) {
      if (!controller.signal.aborted)
        setError(
          failure instanceof Error
            ? failure.message
            : 'Unable to load more news.',
        )
    } finally {
      if (pageActive.current === controller) {
        pageActive.current = null
        setLoadingMore(false)
      }
    }
  }

  const visibleStories =
    mode === 'gateway'
      ? stories.filter((story) =>
          isPublicationInView(story.publishedAt, view, now),
        )
      : stories
  return {
    stories: visibleStories,
    status,
    error,
    nextCursor,
    loadingMore,
    refresh,
    loadMore,
  }
}
