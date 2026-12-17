import { useEffect, useMemo } from 'react'
import { Line } from '@react-three/drei/core/Line.js'
import type { Itinerary } from '../../mapMath'
import { disposeCity, kit } from './geometry'

function vehicle() {
  const { add, box, build } = kit(101)
  // A two-level sightseeing bus with an open rear deck, paired axles and steps.
  box('#7f2921', 0, 0.074, 0, 0.295, 0.11, 0.734)
  box('#e34124', 0, 0.124, 0, 0.341, 0.212, 0.78)
  box('#e34124', 0, 0.31, 0.17, 0.335, 0.174, 0.438)
  for (const side of [-1, 1]) {
    for (const z of [-0.239, 0.235]) {
      add('disc', '#272f39', side * 0.157, 0.008, z, 0.16, 0.16, 0.071, Math.PI / 2)
      add('disc', '#d7dad9', side * 0.157, 0.043, z, 0.09, 0.09, 0.076, Math.PI / 2)
    }
    for (let i = 0; i < 6; i++) box('#263d4c', side * 0.168, 0.22, 0.315 - i * 0.126, 0.015, 0.076, 0.1)
    for (let i = 0; i < 3; i++) box('#284051', side * 0.168, 0.367, 0.318 - i * 0.126, 0.015, 0.088, 0.1)
    box('#ffce3d', side * 0.171, 0.175, 0, 0.012, 0.037, 0.773)
    box('#f73d21', side * 0.154, 0.32, -0.226, 0.032, 0.082, 0.337)
    for (let i = 0; i < 3; i++)
      box('#fac453', side * 0.074, 0.337, -0.118 - i * 0.089, 0.125, 0.063, 0.041)
    add('sphere', '#fff2b7', side * 0.12, 0.125, 0.395, 0.045, 0.046, 0.02)
  }
  box('#1d4159', 0, 0.207, 0.39, 0.284, 0.103, 0.014)
  box('#9bdbec', 0, 0.364, 0.39, 0.295, 0.094, 0.015)
  box('#fff0cf', 0, 0.47, 0.17, 0.34, 0.025, 0.449)
  box('#ef4227', 0, 0.33, -0.377, 0.339, 0.089, 0.017)
  const group = build()
  group.renderOrder = 12
  return group
}

export function TourRoute({
  route,
  progress,
  color,
  unit,
  small,
}: {
  route: Itinerary
  progress: number
  color: string
  unit: number
  small: boolean
}) {
  const line = useMemo(
    () => route.path.map(([x, z]): [number, number, number] => [x, 0.083, z]),
    [route],
  )
  const bus = useMemo(() => vehicle(), [])
  useEffect(() => () => disposeCity(bus), [bus])
  const { p, angle } = route.at(progress)
  const width = small ? 5.5 : 8
  return (
    <>
      <Line
        points={line}
        color="#ffffff"
        lineWidth={width + 4}
        depthWrite={false}
        depthTest={false}
        renderOrder={5}
        toneMapped={false}
      />
      <Line
        points={line}
        color={color}
        lineWidth={width}
        depthWrite={false}
        depthTest={false}
        renderOrder={6}
        toneMapped={false}
      />
      {progress > 0 && progress < 3 && (
        <primitive
          object={bus}
          scale={Math.max(0.87, 46 / unit)}
          rotation={[0, angle, 0]}
          position={[p[0], 0.105, p[1]]}
        />
      )}
    </>
  )
}
