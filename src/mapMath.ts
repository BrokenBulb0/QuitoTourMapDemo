import type { Point, TourRoute, View } from './types/index.ts'

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))
export const baseView: View = { x: 0, y: 0, z: 0, angle: -0.205, pitch: 0.877, zoom: 1 }
export const mapScale = (width: number, height: number) => Math.min(width / 15.6, height / 15.3)
export function project(pt: Point, v: View, scale: number, w: number, h: number): Point {
  const a = Math.sin(v.angle),
    b = Math.cos(v.angle),
    x = pt[0] - v.x,
    z = pt[1] - v.z
  return [
    w / 2 + (b * x - a * z) * scale,
    h / 2 + ((a * x + b * z) * Math.sin(v.pitch) + v.y * Math.cos(v.pitch)) * scale,
  ]
}
export function translate(v: View, dx: number, dy: number, unit: number): View {
  const a = Math.sin(v.angle),
    b = Math.cos(v.angle),
    sx = dx / unit,
    sz = dy / (unit * Math.sin(v.pitch))
  return { ...v, x: clamp(v.x - (sx * b + sz * a), -8, 8), z: clamp(v.z - (-sx * a + sz * b), -10, 10) }
}
const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
]
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])

// Round each corner without cutting through the block. Resample by distance so
// the bus maintains the same speed on a straight and through a turn.
function makeLeg(points: Point[]) {
  const path: Point[] = [points[0]]
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1],
      p = points[i],
      next = points[i + 1]
    const radius = Math.min(0.28, distance(p, prev) * 0.32, distance(p, next) * 0.32)
    const start = mix(p, prev, radius / distance(prev, p))
    const end = mix(p, next, radius / distance(p, next))
    for (let j = 0; j <= 10; j++) {
      const f = j / 10
      path.push(mix(mix(start, p, f), mix(p, end, f), f))
    }
  }
  path.push(points[points.length - 1])
  const lengths = [0]
  for (let j = 1; j < path.length; j++) lengths.push(lengths[j - 1] + distance(path[j], path[j - 1]))
  const length = lengths[lengths.length - 1]
  function sample(progress: number): Point {
    const at = clamp(progress, 0, 1) * length
    let i = 1
    while (i < lengths.length - 1 && lengths[i] < at) i++
    return mix(path[i - 1], path[i], (at - lengths[i - 1]) / (lengths[i] - lengths[i - 1]))
  }
  return { path, sample, length }
}

export function itinerary(tour: TourRoute) {
  const legs = tour.via.map((via, i) =>
    makeLeg([tour.stops[i].position, ...via, tour.stops[i + 1].position]),
  )
  const path = legs.flatMap((leg, i) => leg.path.slice(i ? 1 : 0))
  function at(progress: number) {
    const i = clamp(Math.floor(progress), 0, legs.length - 1)
    const r = progress - i,
      leg = legs[i]
    const p = leg.sample(r),
      before = leg.sample(r - 0.008),
      after = leg.sample(r + 0.008)
    return { p, angle: Math.atan2(after[0] - before[0], after[1] - before[1]) }
  }
  return { legs, path, at }
}
export type Itinerary = ReturnType<typeof itinerary>

// Camera orbits use a 3D pivot within the actual landmark. The overhead
// projection and angled view share a target, including when the user rotates.
const focus: Record<string, [number, number, number, number, number]> = {
  'fc-1': [3, 0.33, -7, 3.7, 0.78],
  'fc-2': [1.86, 0.31, -3, 3.12, 0.77],
  'fc-3': [-3, 1.35, 1.13, 3.32, 0.63],
  'fc-4': [-1.98, 1.85, 6.76, 2.96, 0.61],
  'hc-1': [3, 0.52, -7, 3.64, 0.71],
  'hc-2': [1, 0.93, -3, 4.12, 0.57],
  'hc-3': [-3, 0.74, 1.17, 3.94, 0.6],
  'hc-4': [2, 0.52, 6, 3.65, 0.48],
  'mm-1': [0, 0.34, 5, 3.05, 0.82],
  'mm-2': [-5, 0.89, -9.64, 1.76, 1.12],
  'mm-3': [2, 1.51, 0, 3.18, 0.57],
  'mm-4': [5, 0.43, -5, 3.82, 0.71],
}
export function stopView(id: string, current: View): View {
  const [x, y, z, zoom, pitch] = focus[id]
  const flat = current.pitch > 1.5
  return {
    x,
    y,
    z,
    zoom: flat ? 2.09 : zoom,
    angle: flat ? 0 : id === 'hc-4' ? -1.42 : -0.37,
    pitch: flat ? 1.57 : pitch,
  }
}
