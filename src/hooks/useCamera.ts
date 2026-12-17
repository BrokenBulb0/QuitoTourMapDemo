import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent, WheelEvent, KeyboardEvent } from 'react'
import type { Point, TourStop, View } from '../types'
import { baseView, clamp, mapScale, stopView, translate } from '../mapMath'
import { useReducedMotion } from './useMobile'

export function useCamera(width: number, height: number, stop: TourStop | null, route: string) {
  const reduced = useReducedMotion()
  const [camera, setCamera] = useState<View>(() => (stop ? stopView(stop.id, baseView) : baseView))
  const now = useRef(camera),
    frame = useRef(0)
  const [orbiting, setOrbit] = useState(false)
  const points = useRef(new Map<number, Point>())
  const update = useCallback((v: View) => {
    now.current = v
    setCamera(v)
  }, [])
  const fly = useCallback(
    (to: View, duration = 740) => {
      cancelAnimationFrame(frame.current)
      setOrbit(false)
      const from = now.current,
        start = performance.now()
      if (reduced || !duration) {
        update(to)
        return
      }
      function animate(t: number) {
        const a = clamp((t - start) / duration, 0, 1)
        const ease = a < 0.5 ? 4 * a ** 3 : 1 - (-2 * a + 2) ** 3 / 2
        const lerp = (key: keyof View) => from[key] + (to[key] - from[key]) * ease
        update({
          x: lerp('x'),
          y: lerp('y'),
          z: lerp('z'),
          angle: lerp('angle'),
          zoom: lerp('zoom'),
          pitch: lerp('pitch'),
        })
        if (a < 1) frame.current = requestAnimationFrame(animate)
      }
      frame.current = requestAnimationFrame(animate)
    },
    [reduced, update],
  )
  useEffect(() => {
    const target = stop
      ? stopView(stop.id, now.current)
      : now.current.pitch > 1.5
        ? { ...baseView, pitch: 1.57, angle: 0 }
        : baseView
    const request = requestAnimationFrame(() => fly(target))
    return () => {
      cancelAnimationFrame(request)
      cancelAnimationFrame(frame.current)
    }
  }, [fly, stop, route])
  useEffect(() => {
    if (!orbiting || !stop) return
    let last = performance.now(),
      handle = 0
    function spin(time: number) {
      const delta = time - last
      if (delta > 30) {
        last = time
        update({ ...now.current, angle: now.current.angle + Math.min(90, delta) * 0.0003 })
      }
      handle = requestAnimationFrame(spin)
    }
    handle = requestAnimationFrame(spin)
    return () => cancelAnimationFrame(handle)
  }, [orbiting, stop, update])
  const orbit = () => {
    cancelAnimationFrame(frame.current)
    if (!orbiting && stop) update(stopView(stop.id, baseView))
    setOrbit(!orbiting)
  }
  const unit = (c: View) => Math.max(1, mapScale(width, height) * c.zoom)
  const scale = (factor: number, offset: Point = [0, 0], duration = 220) => {
    const view = now.current,
      zoom = clamp(view.zoom * factor, 0.78, 4.8)
    const ratio = zoom / view.zoom - 1
    fly(
      translate({ ...view, zoom }, -offset[0] * ratio, -offset[1] * ratio, unit({ ...view, zoom })),
      duration,
    )
  }
  const reset = () =>
    fly({
      ...baseView,
      pitch: now.current.pitch > 1.5 ? 1.57 : baseView.pitch,
      angle: now.current.pitch > 1.5 ? 0 : baseView.angle,
    })
  const rotate = (r: number) => fly({ ...now.current, angle: now.current.angle + r }, 410)
  const north = () => fly({ ...now.current, angle: 0 }, 400)
  const tilt = () =>
    fly(
      {
        ...now.current,
        ...(now.current.pitch > 1.5
          ? { angle: baseView.angle, pitch: baseView.pitch }
          : { angle: 0, pitch: 1.57 }),
      },
      520,
    )
  const clear = (e: PointerEvent<HTMLDivElement>) => points.current.delete(e.pointerId)
  const handlers = {
    onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
      if (e.target !== e.currentTarget) return
      const delta: Record<string, Point> = {
        ArrowLeft: [68, 0],
        ArrowRight: [-68, 0],
        ArrowUp: [0, 68],
        ArrowDown: [0, -68],
      }
      const v = now.current
      if (e.key in delta) fly(translate(v, ...delta[e.key], unit(v)), 160)
      else if (e.key === '+' || e.key === '=') scale(1.34)
      else if (e.key === '-') scale(1 / 1.34)
      else if (e.key === 'Home') reset()
      else return
      e.preventDefault()
    },
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if ((e.target as HTMLElement).closest('button,a')) return
      cancelAnimationFrame(frame.current)
      setOrbit(false)
      e.currentTarget.setPointerCapture(e.pointerId)
      points.current.set(e.pointerId, [e.clientX, e.clientY])
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      const prev = points.current.get(e.pointerId)
      if (!prev) return
      const dx = e.clientX - prev[0],
        dy = e.clientY - prev[1],
        v = now.current
      points.current.set(e.pointerId, [e.clientX, e.clientY])
      if (points.current.size === 2) {
        const other = Array.from(points.current.entries()).find(([id]) => id !== e.pointerId)![1]
        const dist = (x: number, y: number) => Math.hypot(other[0] - x, other[1] - y)
        const a = dist(...prev),
          b = dist(e.clientX, e.clientY)
        const offset =
          Math.atan2(e.clientY - other[1], e.clientX - other[0]) -
          Math.atan2(prev[1] - other[1], prev[0] - other[0])
        if (a > 10 && b > 10)
          update({
            ...v,
            angle: v.angle + Math.atan2(Math.sin(offset), Math.cos(offset)),
            zoom: clamp((v.zoom * b) / a, 0.78, 4.8),
          })
      } else if (e.buttons === 2 || e.shiftKey)
        update({ ...v, angle: v.angle + dx * 0.0065, pitch: clamp(v.pitch + dy * 0.005, 0.5, 1.57) })
      else update(translate(v, dx, dy, unit(v)))
    },
    onPointerUp: clear,
    onPointerCancel: clear,
    onLostPointerCapture: clear,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
    onWheel(e: WheelEvent<HTMLDivElement>) {
      if (e.ctrlKey || e.metaKey) return
      const box = e.currentTarget.getBoundingClientRect()
      scale(
        Math.exp(-clamp(e.deltaY, -140, 140) * 0.002),
        [e.clientX - box.left - width / 2, e.clientY - box.top - height / 2],
        0,
      )
    },
  }
  return { camera, handlers, unit: unit(camera), scale, reset, north, rotate, tilt, orbit, orbiting }
}
