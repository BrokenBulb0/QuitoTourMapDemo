import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect } from 'react'
import * as THREE from 'three'
import { CityMap } from './CityMap'
import { TourRoute } from './TourRoute'
import type { Itinerary } from '../../mapMath'
import type { TourRoute as Route, View } from '../../types'

// React supplies the view values. Three.js owns the camera and renderer state.
function placeCamera(camera: THREE.OrthographicCamera, view: View, unit: number) {
  const { angle, pitch, x, y, z } = view
  const distance = 52
  camera.zoom = unit
  camera.position.set(
    x + distance * Math.sin(angle) * Math.cos(pitch),
    y + distance * Math.sin(pitch),
    z + distance * Math.cos(angle) * Math.cos(pitch),
  )
  camera.lookAt(x, y, z)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
function refreshShadows(renderer: THREE.WebGLRenderer) {
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
}

function Camera({ view, unit }: { view: View; unit: number }) {
  const { camera, invalidate, size } = useThree()
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return
    placeCamera(camera, view, unit)
    invalidate()
  }, [camera, unit, view, size, invalidate])
  return null
}
function Lighting({ tour, small, night }: { tour: string; small: boolean; night: boolean }) {
  const { gl, invalidate, scene } = useThree()
  useLayoutEffect(() => {
    refreshShadows(gl)
    invalidate()
  }, [gl, scene, invalidate, tour, small, night])
  const res = small ? 1024 : 2048
  return (
    <>
      <hemisphereLight args={night ? ['#718de8', '#896699', 0.69] : ['#fff8ee', '#d7ebff', 1.78]} />
      {night && (
        <>
          <pointLight color="#ffae44" position={[-3.62, 0.69, 2.31]} intensity={6} distance={4} />
          <pointLight color="#ffd079" position={[-2, 2.57, 7.7]} intensity={4} distance={3} />
          <pointLight color="#f6a849" position={[1.9, 0.79, 1.61]} intensity={7} distance={4.2} />
          <pointLight color="#ffc780" position={[2.66, 0.97, -5.94]} intensity={5} distance={3.8} />
          <pointLight color="#ffc780" position={[0.51, 0.64, -1.95]} intensity={5} distance={3.7} />
        </>
      )}
      <directionalLight
        position={[-8, 14, 6]}
        color={night ? '#8daafa' : '#ffefda'}
        intensity={night ? 0.66 : 2.05}
        castShadow
        shadow-mapSize-width={res}
        shadow-mapSize-height={res}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={0.1}
        shadow-camera-far={55}
        shadow-normalBias={0.018}
        shadow-bias={-0.00023}
        shadow-radius={2.2}
      />
    </>
  )
}

function ContextWatch({ fallback }: { fallback: () => void }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    const surface = gl.domElement
    surface.addEventListener('webglcontextlost', fallback)
    return () => surface.removeEventListener('webglcontextlost', fallback)
  }, [gl, fallback])
  return null
}

export type SceneProps = {
  tour: Route
  route: Itinerary
  view: View
  unit: number
  progress: number
  small: boolean
  night: boolean
  detail: boolean
  fallback: () => void
}
export default function Scene({
  tour,
  route,
  view,
  unit,
  progress,
  small,
  night,
  detail,
  fallback,
}: SceneProps) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      flat
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, small ? 1.6 : 1.75]}
      camera={{ near: 0.05, far: 130, position: [0, 37, 37] }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <color attach="background" args={[night ? '#222b51' : '#c6ded8']} />
      <fog attach="fog" args={night ? ['#22214e', 54, 74] : ['#d4e6de', 54, 76]} />
      <Camera view={view} unit={unit} />
      <ContextWatch fallback={fallback} />
      <Lighting tour={tour.id} small={small} night={night} />
      <CityMap route={tour.id} night={night} />
      {!detail && (
        <TourRoute route={route} color={tour.color} progress={progress} unit={unit} small={small} />
      )}
    </Canvas>
  )
}
