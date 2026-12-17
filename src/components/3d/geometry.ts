import * as THREE from 'three'
import type { Point } from '../../types'

// A single draw call per shape keeps all of the little façade details affordable.
const shapes = () => ({
  block: new THREE.BoxGeometry(),
  disc: new THREE.CylinderGeometry(0.5, 0.5, 1, 24).rotateX(Math.PI / 2),
  trim: new THREE.TorusGeometry(0.46, 0.04, 5, 32),
  window: new THREE.BoxGeometry(),
  lamp: new THREE.IcosahedronGeometry(0.5, 1),
  drum: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new THREE.CylinderGeometry(0.015, 0.5, 1, 7),
  taper: new THREE.CylinderGeometry(0.3, 0.5, 1, 8),
  hip: new THREE.CylinderGeometry(0.25, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  spire: new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  sphere: new THREE.IcosahedronGeometry(0.5, 0),
  globe: new THREE.IcosahedronGeometry(0.5, 1),
  arch: new THREE.TorusGeometry(0.43, 0.07, 5, 16, Math.PI),
  ring: new THREE.TorusGeometry(0.46, 0.04, 5, 24).rotateX(-Math.PI / 2),
})
type Shape = keyof ReturnType<typeof shapes>
type Piece = { matrix: THREE.Matrix4; color: string }
export function kit(seed: number) {
  const batches = new Map<Shape, Piece[]>()
  const cube = new THREE.Object3D()
  const rng = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const pick = <T>(items: T[]) => items[Math.floor(rng() * items.length)]
  // y is the elevation of the base. The geometry is centered about the origin.
  function add(
    shape: Shape,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    roll = 0,
    tilt = 0,
  ) {
    cube.position.set(x, y + h / 2, z)
    cube.scale.set(w, h, d)
    cube.rotation.set(tilt, yaw, roll, 'YXZ')
    cube.updateMatrix()
    let batch = batches.get(shape)
    if (!batch) {
      batch = []
      batches.set(shape, batch)
    }
    batch.push({ matrix: cube.matrix.clone(), color })
  }
  function box(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
  ) {
    add('block', color, x, y, z, w, h, d, yaw)
  }
  function pane(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
  ) {
    add(Math.sin(x * 41.7 + z * 52 + y * 24) > 0.02 ? 'window' : 'block', color, x, y, z, w, h, d, yaw)
  }
  function strip(color: string, a: Point, b: Point, width: number, y = 0.03, h = 0.012) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1]
    box(color, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, width, h, Math.hypot(dx, dz), Math.atan2(dx, dz))
  }
  function build() {
    const group = new THREE.Group()
    const geo = shapes()
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.97, metalness: 0, flatShading: true })
    const colors = new Map<string, THREE.Color>()
    for (const shape of Object.keys(geo) as Shape[]) {
      const batch = batches.get(shape)
      if (!batch) {
        geo[shape].dispose()
        continue
      }
      const material = shape === 'window' || shape === 'lamp' ? mat.clone() : mat
      const instance = new THREE.InstancedMesh(geo[shape], material, batch.length)
      instance.name = shape
      instance.castShadow = instance.receiveShadow = true
      batch.forEach(({ matrix, color }, i) => {
        instance.setMatrixAt(i, matrix)
        if (!colors.has(color)) colors.set(color, new THREE.Color(color))
        instance.setColorAt(i, colors.get(color)!)
      })
      instance.computeBoundingSphere()
      group.add(instance)
    }
    return group
  }
  return { rng, pick, box, pane, add, strip, build }
}
export type Kit = ReturnType<typeof kit>

export function disposeCity(group: THREE.Group) {
  const materials = new Set<THREE.Material>()
  group.traverse((item) => {
    if (item instanceof THREE.Mesh) {
      item.geometry.dispose()
      if (item instanceof THREE.InstancedMesh) item.dispose()
      for (const mat of [item.material].flat()) materials.add(mat)
    }
  })
  materials.forEach((m) => m.dispose())
}
