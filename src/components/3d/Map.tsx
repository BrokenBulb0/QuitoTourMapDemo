import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useStore, currentLabel } from '../../store/useStore'
import { itinerary, project } from '../../mapMath'
import { useCamera } from '../../hooks/useCamera'
import { TourStop } from './TourStop'
import { Icon } from '../ui/Icon'
import type { Point } from '../../types'

const Scene = lazy(() => import('./Scene'))
class MapBoundary extends Component<{ children: ReactNode; fallback: () => void }, { lost: boolean }> {
  state = { lost: false }
  static getDerivedStateFromError() {
    return { lost: true }
  }
  componentDidCatch() {
    this.props.fallback()
  }
  render() {
    return this.state.lost ? null : this.props.children
  }
}

function supportsGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!context
  } catch {
    return false
  }
}

// The projected streets, route and DOM pins stay usable without a graphics context.
function StreetPlan({
  screen,
  points,
  unit,
  color,
}: {
  screen: (p: Point) => Point
  points: Point[]
  unit: number
  color: string
}) {
  const blocks = []
  for (let x = -17; x < 18; x += 2)
    for (let y = -21; y < 22; y += 2) {
      const p: Point[] = [
        [x - 0.86, y - 0.86],
        [x + 0.86, y - 0.86],
        [x + 0.86, y + 0.86],
        [x - 0.86, y + 0.86],
      ]
      blocks.push(
        <polygon
          key={x + '-' + y}
          points={p.map(screen).join(' ')}
          fill={(x * 3 + y * 7) % 11 === 0 || Math.abs(x) > 9 ? '#b6d79f' : '#e1d9c8'}
          stroke="#f9f5e7"
          strokeWidth={0.065 * unit}
        />,
      )
    }
  return (
    <svg className="plan" width="100%" height="100%" aria-hidden="true">
      {blocks}
      <polyline
        points={points.map(screen).join(' ')}
        stroke="white"
        strokeLinejoin="round"
        strokeWidth={11}
        fill="none"
      />
      <polyline
        points={points.map(screen).join(' ')}
        stroke={color}
        strokeLinejoin="round"
        strokeWidth={7}
        fill="none"
      />
    </svg>
  )
}

export function Map() {
  const wrapper = useRef<HTMLDivElement>(null)
  const [{ w, h }, resize] = useState({ w: 0, h: 0 })
  const [gpu, setGpu] = useState(supportsGL)
  const fallback = useCallback(() => setGpu(false), [])
  const [night, setNight] = useState(false)
  const [wide, setWide] = useState(false)
  const language = useStore((s) => s.language),
    en = language === 'en'
  const tour = useStore((s) => s.tour),
    stop = useStore((s) => s.stop),
    open = useStore((s) => s.open)
  const progress = useStore((s) => s.progress),
    active = useStore(currentLabel)
  const route = useMemo(() => itinerary(tour), [tour])
  const { camera, unit, handlers, reset, scale, rotate, north, tilt, orbit, orbiting } = useCamera(
    w,
    h,
    stop,
    tour.id,
  )
  const screen = (pt: Point) => project(pt, camera, unit, w, h)
  const coords = tour.stops.map((item) => screen(item.position))
  const small = w < 600
  useEffect(() => {
    const el = wrapper.current!
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      resize({ w: width, h: height })
    })
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [])
  useEffect(() => {
    const esc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !useStore.getState().panel) setWide(false)
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const labelFit = en ? 'Fit route' : 'Ver recorrido'
  const labelView = wide
    ? en
      ? 'Exit full map'
      : 'Cerrar mapa completo'
    : en
      ? 'Full map'
      : 'Mapa completo'
  const routeName = tour.title[language]
  const detail = !!stop && camera.zoom > 1.65 && gpu
  const theme = night ? (en ? 'Day view' : 'Vista de día') : en ? 'Evening view' : 'Vista de noche'
  const show = useStore((s) => s.show)
  const fit = () => {
    if (stop) show(tour)
    else reset()
  }
  return (
    <section
      className={'map-area' + (wide ? ' full-map' : '') + (night ? ' night' : '')}
      ref={wrapper}
      aria-label={en ? 'Interactive map' : 'Mapa interactivo'}
    >
      <div
        tabIndex={0}
        className="surface"
        aria-label={
          en
            ? 'Pan with arrow keys. Zoom with plus or minus. Home fits the route.'
            : 'Usa las flechas para mover el mapa. Usa más o menos para el zoom. Inicio centra la ruta.'
        }
        {...handlers}
      >
        {w > 0 &&
          (gpu ? (
            <MapBoundary fallback={fallback}>
              <Suspense
                fallback={
                  <div className="map-wait" role="status">
                    {en ? 'Drawing Quito…' : 'Dibujando Quito…'}
                  </div>
                }
              >
                <Scene
                  view={camera}
                  tour={tour}
                  unit={unit}
                  small={small}
                  route={route}
                  progress={progress}
                  night={night}
                  detail={detail}
                  fallback={fallback}
                />
              </Suspense>
            </MapBoundary>
          ) : (
            <StreetPlan unit={unit} screen={screen} color={tour.color} points={route.path} />
          ))}
        {w > 0 && !gpu && progress > 0 && progress < 3 && (
          <span
            className="flat-bus"
            style={{ left: screen(route.at(progress).p)[0], top: screen(route.at(progress).p)[1] }}
          >
            <Icon name="bus" />
          </span>
        )}
        {w > 0 &&
          !detail &&
          coords.map(([x, y], i) => {
            const item = tour.stops[i]
            const collides = coords.some(
              ([u, v], n) =>
                n !== i && Math.abs(x - u) < (small ? 128 : 192) && Math.abs(y - v) < (small ? 43 : 57),
            )
            const inset = x < (small ? 79 : 112) || x > w - (small ? 97 : 136) || y < 62
            return (
              <TourStop
                key={item.id}
                item={item}
                index={i}
                point={[x, y]}
                hidden={x < 5 || y < 18 || x > w - 4 || y > h + 14}
                compact={inset || (collides && active !== item.id) || (!!stop && active !== item.id)}
              />
            )
          })}
      </div>
      <div className="map-corner">
        <button
          className="map-name float"
          onClick={() => open('routes')}
          aria-label={en ? 'Choose a tour' : 'Elegir recorrido'}
        >
          <span className="route-dot" />
          {routeName}
          <Icon name="down" size={15} />
        </button>
        <button
          className="float icon map-expand"
          aria-label={labelView}
          title={labelView}
          aria-pressed={wide}
          onClick={() => setWide(!wide)}
        >
          <Icon name={wide ? 'collapse' : 'expand'} />
        </button>
        {gpu && (
          <button
            className="float icon theme"
            title={theme}
            aria-label={theme}
            aria-pressed={night}
            onClick={() => setNight(!night)}
          >
            <Icon name={night ? 'sun' : 'moon'} size={19} />
          </button>
        )}
      </div>
      <div className="top-tools">
        <button
          className="float compass"
          title={en ? 'Face north' : 'Orientar al norte'}
          aria-label={en ? 'Face north' : 'Orientar al norte'}
          onClick={north}
        >
          <svg
            style={{ transform: 'rotate(' + camera.angle + 'rad)' }}
            width="33"
            height="37"
            viewBox="0 0 32 40"
          >
            <text x={16} y={10} textAnchor="middle" fontSize={11} fontWeight={800} fill="currentColor">
              N
            </text>
            <path d="M16 12 23 35 16 31 9 35Z" fill="#e04c29" />
            <path d="M16 12 23 35 16 31Z" fill="#963b2b" />
          </svg>
        </button>
        <button
          className="float icon"
          onClick={tilt}
          title={en ? 'Switch perspective' : 'Cambiar perspectiva'}
          aria-label={en ? 'Switch perspective' : 'Cambiar perspectiva'}
        >
          {camera.pitch > 1.5 ? (gpu ? '3D' : '◩') : '2D'}
        </button>
      </div>
      <div className="bottom-tools">
        <button
          className="float icon"
          aria-label={en ? 'Rotate map' : 'Girar mapa'}
          title={en ? 'Rotate map' : 'Girar mapa'}
          onClick={() => rotate(Math.PI / 4)}
        >
          <Icon name="rotate" />
        </button>
        <button className="float icon" aria-label={labelFit} title={labelFit} onClick={fit}>
          <Icon name="fit" />
        </button>
        <div className="float zoom">
          <button
            className="icon"
            aria-label={en ? 'Zoom in' : 'Acercar'}
            disabled={camera.zoom >= 4.79}
            onClick={() => scale(1.4)}
          >
            <Icon name="plus" />
          </button>
          <button
            className="icon"
            aria-label={en ? 'Zoom out' : 'Alejar'}
            disabled={camera.zoom <= 0.781}
            onClick={() => scale(1 / 1.4)}
          >
            <Icon name="minus" />
          </button>
        </div>
      </div>
      {detail && (
        <div className="caption-group">
          <button className="orbit float" onClick={orbit} aria-pressed={orbiting}>
            <Icon name={orbiting ? 'pause' : 'play'} size={15} />
            {orbiting ? (en ? 'Pause' : 'Pausar') : '360°'}
          </button>
          <button className="landmark-caption float" onClick={fit} title={labelFit}>
            <span className="route-dot" />
            {stop.name[language]}
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      <button className="info-pill" onClick={() => open('info')}>
        <Icon name="info" size={16} />
        {gpu ? (en ? 'Map guide' : 'Guía del mapa') : en ? 'Illustrated plan' : 'Plano ilustrado'}
      </button>
    </section>
  )
}
