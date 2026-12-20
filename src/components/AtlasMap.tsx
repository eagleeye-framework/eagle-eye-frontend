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
  resetKey: number
  focusKey: number
  stories: Story[]
  selected?: Story
  coverage?: Coverage
  onStory: (story: Story) => void
  onCoverage: (coverage: Coverage) => void
  onReset: () => void
}

const styleUrl = 'https://tiles.openfreemap.org/styles/positron'
maplibregl.setWorkerUrl(mapWorkerUrl)
maplibregl.setWorkerCount(2)

function colorGlobe(style: StyleSpecification): StyleSpecification {
  for (const layer of style.layers) {
    if (layer.type === 'background') {
      layer.paint = {
        ...layer.paint,
        'background-color': [
          'interpolate',
          ['linear'],
          ['zoom'],
          3,
          '#929bb0',
          7,
          '#f2f3f0',
        ],
      }
    }
    if (layer.type === 'fill' && layer.id === 'water') {
      layer.paint = {
        ...layer.paint,
        'fill-color': [
          'interpolate',
          ['linear'],
          ['zoom'],
          3,
          '#263c50',
          7,
          '#b8d7e4',
        ],
      }
    }
    if (
      layer.type === 'symbol' &&
      layer.paint &&
      typeof layer.paint['text-color'] === 'string'
    ) {
      layer.paint['text-color'] = [
        'interpolate',
        ['linear'],
        ['zoom'],
        3,
        '#d2d7e3',
        7,
        layer.paint['text-color'],
      ]
      layer.paint['text-halo-color'] = [
        'interpolate',
        ['linear'],
        ['zoom'],
        3,
        '#263c50',
        7,
        '#ffffff',
      ]
    }
    if (layer.type === 'fill' && layer.id === 'park') {
      layer.paint = {
        ...layer.paint,
        'fill-color': [
          'interpolate',
          ['linear'],
          ['zoom'],
          3,
          '#909faf',
          7,
          '#cfe0c8',
        ],
      }
    }
  }
  return { ...style, projection: { type: 'globe' } }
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
    void fetch(styleUrl, {
      signal: AbortSignal.any([abort.signal, AbortSignal.timeout(20_000)]),
    })
      .then((response) => {
        if (!response.ok) throw new Error('Basemap unavailable')
        return response.json() as Promise<StyleSpecification>
      })
      .then((style) => {
        if (abort.signal.aborted || !container.current) return
        map = new maplibregl.Map({
          container: container.current,
          style: colorGlobe(style),
          center: globalView.center,
          zoom: globalView.zoom,
          maxZoom: 18,
          minZoom: 0.6,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          maxPitch: 0,
          canvasContextAttributes: { antialias: true },
        })
        mapRef.current = map
        map.touchZoomRotate.disableRotation()
        map.addControl(
          new maplibregl.AttributionControl({ compact: false }),
          'bottom-right',
        )
        map.on('load', () => {
          clearTimeout(loadingTimeout)
          setFailure('')
          if (!map) return
          map.setSky({
            'sky-color': '#101925',
            'horizon-color': '#1b3046',
            'fog-color': '#172b41',
            'atmosphere-blend': 0.75,
          })
          map.addSource('coverage-links', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          })
          map.addLayer({
            id: 'coverage-links',
            type: 'line',
            source: 'coverage-links',
            paint: {
              'line-color': '#8d6fb8',
              'line-width': 2,
              'line-opacity': 0.85,
              'line-dasharray': [2, 2],
            },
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
        resize = new ResizeObserver(() => map?.resize())
        resize.observe(container.current)
      })
      .catch(() => {
        if (!abort.signal.aborted)
          setFailure(
            'The basemap could not load. Check your connection and try again.',
          )
      })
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
      zoom: props.area.zoom,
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
  }, [ready, rotating, reduced, props.area.id, zoom])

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
  }, [props.stories, props.selected, props.coverage, ready])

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
        <span className="map-view-label">
          <Globe2 size={14} />
          {zoom >= 10
            ? 'STREET LEVEL'
            : props.area.id === 'global'
              ? 'GLOBAL OVERVIEW'
              : 'REGIONAL OVERVIEW'}
        </span>
        <h2>{props.selected?.eventLocation?.name ?? props.area.name}</h2>
        <p>
          {props.selected?.eventLocation
            ? 'Possible event city · approximate GeoNames city center'
            : props.area.id === 'global'
              ? 'Explore the places behind the headlines.'
              : 'A closer look at the stories shaping this place.'}
        </p>
      </div>
      {!ready && !failure && (
        <div className="map-loading" role="status">
          <span className="orbit-loader" />
          <span>Opening the atlas…</span>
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
              zoom: props.selected?.eventLocation ? 11.5 : props.area.zoom,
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
        {props.area.id === 'global' && (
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
