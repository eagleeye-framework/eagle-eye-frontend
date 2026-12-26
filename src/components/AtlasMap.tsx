import { globeStyle } from './globeStyle'
import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import mapWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import type {
  GeoJSONSource,
  Map as LibreMap,
  Marker,
  StyleSpecification,
} from 'maplibre-gl'
import {
  Compass,
  Globe2,
  LocateFixed,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { globalView } from '../data/areas'
import type { Area, Coverage, Story } from '../data/types'
import { useReducedMotion } from '../hooks/useReducedMotion'

interface Props {
  area: Area
  visible: boolean
  resetKey: number
  focusKey: number
  stories: Story[]
  selected?: Story
  coverage?: Coverage
  onStory: (story: Story) => void
  onCoverage: (coverage: Coverage) => void
  onReset: () => void
}

const styleUrl = 'https://tiles.openfreemap.org/styles/liberty'
maplibregl.setWorkerUrl(mapWorkerUrl)
maplibregl.setWorkerCount(2)

function overviewZoom(container: HTMLElement) {
  const diameter = Math.min(
    container.clientWidth * 0.84,
    container.clientHeight * 0.84,
  )
  return Math.max(0.6, Math.log2((diameter * Math.PI) / 512) + 0.28)
}

function areaZoom(area: Area, container: HTMLElement) {
  if (area.id === 'global') return overviewZoom(container)
  // Fit the same neighborhood in compact panels while retaining street detail.
  const scale = Math.min(
    container.clientWidth / 800,
    container.clientHeight / 760,
    1,
  )
  return area.zoom < 10 ? area.zoom : Math.max(10, area.zoom + Math.log2(scale))
}

export function AtlasMap(props: Props) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LibreMap | null>(null)
  const markers = useRef<Marker[]>([])
  const callbacks = useRef(props)
  callbacks.current = props
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)
  const [failure, setFailure] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [rotating, setRotating] = useState(!reduced)
  const [streetStatus, setStreetStatus] = useState<
    'loading' | 'ready' | 'failed'
  >('loading')
  const [zoom, setZoom] = useState(globalView.zoom)

  useEffect(() => {
    if (!container.current) return
    const abort = new AbortController()
    let map: LibreMap | undefined
    let resize: ResizeObserver | undefined
    const loadingTimeout = window.setTimeout(
      () =>
        setFailure(
          'The basemap is taking too long to load. Check your connection and retry.',
        ),
      20_000,
    )
    setReady(false)
    setFailure('')
    setStreetStatus('loading')
    let fittedZoom = overviewZoom(container.current)
    try {
      map = new maplibregl.Map({
        container: container.current,
        style: globeStyle(),
        center: globalView.center,
        zoom: fittedZoom,
        maxZoom: 18,
        minZoom: 0.6,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        maxPitch: 0,
        canvasContextAttributes: { antialias: true },
      })
      mapRef.current = map
      setZoom(fittedZoom)
      map.touchZoomRotate.disableRotation()
      map.addControl(
        new maplibregl.AttributionControl({ compact: false }),
        'bottom-right',
      )
      map.on('style.load', () => {
        clearTimeout(loadingTimeout)
        setFailure('')
        if (!map) return
        map.setSky({
          'sky-color': '#f0f6fc',
          'horizon-color': '#c6ddf2',
          'fog-color': '#edf4fa',
          'atmosphere-blend': 0.75,
        })

        setReady(true)
      })
      map.on('zoom', () => {
        if (map) setZoom(map.getZoom())
      })
      map.on('dragstart', () => setRotating(false))
      map.on('wheel', () => setRotating(false))
      map.on('touchstart', () => setRotating(false))
      map.on('error', (event) => {
        if (
          !abort.signal.aborted &&
          event.error &&
          !map?.getStyle()?.layers?.length
        ) {
          setFailure(
            'The basemap could not load. Check your connection and try again.',
          )
        }
      })
      resize = new ResizeObserver(() => {
        if (!map) return
        const fit =
          callbacks.current.area.id === 'global' &&
          Math.abs(map.getZoom() - fittedZoom) < 0.01
        map.resize()
        fittedZoom = overviewZoom(map.getContainer())
        if (fit) map.setZoom(fittedZoom)
      })
      resize.observe(container.current)
      const atlas = map
      atlas.once('style.load', () => {
        void fetch(styleUrl, {
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(20000)]),
        })
          .then((response) => {
            if (!response.ok) throw new Error()
            return response.json() as Promise<StyleSpecification>
          })
          .then((style) => {
            if (abort.signal.aborted) return
            atlas.once('style.load', () => setStreetStatus('ready'))
            atlas.setStyle(globeStyle(style), { diff: false })
          })
          .catch(() => {
            if (!abort.signal.aborted) setStreetStatus('failed')
          })
      })
    } catch {
      setFailure('The map could not start. Check WebGL support and try again.')
    }
    return () => {
      abort.abort()
      clearTimeout(loadingTimeout)
      resize?.disconnect()
      markers.current.forEach((marker) => marker.remove())
      markers.current = []
      map?.remove()
      mapRef.current = null
    }
  }, [attempt])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    setRotating(props.area.id === 'global' && !reduced)
    map.flyTo({
      center: props.area.center,
      zoom: areaZoom(props.area, map.getContainer()),
      bearing: 0,
      pitch: 0,
      duration: reduced ? 0 : 1600,
      essential: false,
    })
  }, [props.area, props.resetKey, reduced, ready])

  useEffect(() => {
    const story = callbacks.current.selected
    const map = mapRef.current
    if (
      !map ||
      !ready ||
      props.focusKey === 0 ||
      !story?.eventLocation ||
      !story.coordinates
    )
      return
    setRotating(false)
    map.flyTo({
      center: story.coordinates,
      zoom: 11.5,
      bearing: 0,
      pitch: 0,
      duration: reduced ? 0 : 1200,
      essential: false,
    })
  }, [ready, props.focusKey, reduced])

  useEffect(() => {
    if (
      !ready ||
      !rotating ||
      !props.visible ||
      reduced ||
      props.area.id !== 'global' ||
      zoom > 3.5
    )
      return
    let frame = 0
    let previous = 0
    const animate = (time: number) => {
      const map = mapRef.current
      if (!map) return
      if (previous && !document.hidden && !map.isMoving()) {
        const center = map.getCenter()
        map.jumpTo({
          center: [
            center.lng + Math.min(time - previous, 100) * 0.0015,
            center.lat,
          ],
        })
      }
      previous = time
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [ready, rotating, reduced, props.area.id, zoom, props.visible])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    markers.current.forEach((marker) => marker.remove())
    markers.current = []
    for (const story of props.stories) {
      if (!story.coordinates) continue
      const active = story.id === props.selected?.id
      const button = document.createElement('button')
      button.className = `story-marker ${active ? 'epicenter' : ''}`
      button.dataset.storyId = story.id
      button.setAttribute('aria-label', `Select story: ${story.headline}`)
      button.setAttribute('aria-pressed', String(active))
      button.title = story.eventLocation
        ? `${story.headline} — Approximate city location: ${story.eventLocation.name}`
        : story.headline
      button.style.zIndex = active ? '3' : '1'
      button.innerHTML = '<span class="marker-core"></span>'
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        callbacks.current.onStory(story)
      })
      markers.current.push(
        new maplibregl.Marker({
          element: button,
          anchor: 'center',
          opacityWhenCovered: 0,
        })
          .setLngLat(story.coordinates)
          .addTo(map),
      )
    }
    const selected = props.selected
    const connections = []
    if (selected?.coordinates) {
      for (const coverage of selected.coverage) {
        if (!coverage.coordinates) continue
        const button = document.createElement('button')
        button.className = `coverage-marker ${coverage.id === props.coverage?.id ? 'active' : ''}`
        button.dataset.coverageId = coverage.id
        button.setAttribute('aria-label', `Read coverage: ${coverage.headline}`)
        const source = document.createElement('span')
        source.textContent = coverage.source.replace(' · sample', '')
        button.append(source)
        button.addEventListener('click', (event) => {
          event.stopPropagation()
          callbacks.current.onCoverage(coverage)
        })
        markers.current.push(
          new maplibregl.Marker({
            element: button,
            anchor: 'center',
            opacityWhenCovered: 0,
          })
            .setLngLat(coverage.coordinates)
            .addTo(map),
        )
        connections.push({
          type: 'Feature' as const,
          properties: {},
          geometry: {
            type: 'LineString' as const,
            coordinates: [selected.coordinates, coverage.coordinates],
          },
        })
      }
    }
    ;(map.getSource('coverage-links') as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: connections,
    })
    return () => {
      markers.current.forEach((marker) => marker.remove())
      markers.current = []
    }
  }, [props.stories, props.selected, props.coverage, ready, streetStatus])

  return (
    <div
      className={`atlas-map ${zoom >= 10 ? 'street-view' : 'globe-view'}`}
      data-ready={ready}
      data-zoom={zoom.toFixed(2)}
    >
      <div
        className="map-canvas"
        ref={container}
        role="region"
        aria-label="Interactive news map"
      />
      <div className="map-heading">
        <h2>{props.selected?.eventLocation?.name ?? props.area.name}</h2>
      </div>
      {!ready && !failure && (
        <div className="map-loading" role="status">
          <span className="orbit-loader" />
          <span>Opening the atlas…</span>
        </div>
      )}
      {ready && zoom >= 3.2 && streetStatus !== 'ready' && (
        <div className="street-status" role="status">
          {streetStatus === 'loading' ? (
            'Loading street map…'
          ) : (
            <>
              Street map unavailable{' '}
              <button onClick={() => setAttempt((v) => v + 1)}>Retry</button>
            </>
          )}
        </div>
      )}
      {failure && (
        <div className="map-failure" role="alert">
          <Globe2 size={30} />
          <p>{failure}</p>
          <button
            className="text-button"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Retry basemap
          </button>
        </div>
      )}
      <div className="map-controls" aria-label="Map controls">
        <button
          aria-label="Zoom in"
          disabled={!ready}
          onClick={() => {
            setRotating(false)
            mapRef.current?.zoomIn({ duration: reduced ? 0 : 300 })
          }}
        >
          <Plus size={19} />
        </button>
        <button
          aria-label="Zoom out"
          disabled={!ready}
          onClick={() => {
            setRotating(false)
            mapRef.current?.zoomOut({ duration: reduced ? 0 : 300 })
          }}
        >
          <Minus size={19} />
        </button>
        <span />
        <button
          aria-label="Recenter selected area"
          disabled={!ready}
          onClick={() =>
            mapRef.current?.flyTo({
              center:
                props.selected?.eventLocation?.coordinates ?? props.area.center,
              zoom: props.selected?.eventLocation
                ? 11.5
                : container.current
                  ? areaZoom(props.area, container.current)
                  : props.area.zoom,
              duration: reduced ? 0 : 900,
            })
          }
        >
          <LocateFixed size={18} />
        </button>
        <button aria-label="Reset to global view" onClick={props.onReset}>
          <RotateCcw size={17} />
        </button>
      </div>
      <div className="map-bottom">
        <span className="map-legend">
          <i />
          {props.stories.some((story) => story.sample) ? (
            <>
              Epicenter <i /> Related coverage
            </>
          ) : (
            'Approximate event cities'
          )}
        </span>
        {props.area.id === 'global' && zoom <= 3.5 && (
          <button
            className="rotation-control"
            onClick={() => setRotating((value) => !value)}
            disabled={reduced}
            aria-label={
              rotating && !reduced
                ? 'Pause globe rotation'
                : 'Resume globe rotation'
            }
          >
            {rotating && !reduced ? <Pause size={13} /> : <Play size={13} />}
            {reduced
              ? 'Reduced motion'
              : rotating
                ? 'Auto-rotating'
                : 'Rotation paused'}
          </button>
        )}
      </div>
      <span className="compass" aria-hidden="true">
        <span>N</span>
        <Compass size={29} strokeWidth={1} />
      </span>
    </div>
  )
}
