import { useEffect, useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import { disposeCity, kit } from './geometry'
import { landmarks } from './landmarks'
import type { RouteId, Point } from '../../types'

const wallColors = [
  '#fee7b8',
  '#ffe8c8',
  '#fae1c5',
  '#f6bd8a',
  '#efd9ac',
  '#e8956a',
  '#fcf1d9',
  '#9ccace',
  '#fad1a5',
  '#ffd279',
]
const clayColors = ['#c74e31', '#e3844e', '#be5737', '#de6537', '#ad4530', '#e28961', '#d2603b']
const foliage = ['#247652', '#5fa048', '#5d9d50', '#4b9555', '#449748', '#92b647', '#327c51']
const roofTile = '#aa5435',
  sidewalk = '#e7d9bd'

function landscape(route: RouteId) {
  const north = route === 'mitad-mundo'
  function field(x: number, z: number) {
    const edge = Math.abs(x) - 8.48 + Math.sin(z * 0.43) * 0.53
    const h = Math.max(0, edge)
    const ridges =
      Math.sin(x * 0.97 + z * 0.47) * 0.37 +
      Math.cos(x * 0.53 - z * 0.57) * 0.42 +
      Math.sin(z * 0.74) * 0.28
    const rise = Math.max(0, -z - 14.35) * 0.45 + Math.max(0, z - 14.1) * 0.25
    let terrain = (h * 0.75 + rise) * (1 + ridges * 0.48) + Math.min(1, h + rise) * ridges * 0.37
    if (north) {
      const caldera = Math.hypot(x + 5, (z + 10.45) * 1.08)
      const cone = Math.max(0, 1 - Math.abs(caldera - 3.14) / 1.71)
      const rim = Math.min(1, Math.max(0, (-z - 6.25) * 0.96))
      terrain = terrain * (1 - rim * 0.52) + cone * (2.28 + ridges * 0.75) * rim
    }
    return Math.max(-0.01, terrain)
  }
  // A triangulated relief avoids hundreds of terrain tiles and recomputes only on a route change.
  const raw = new THREE.PlaneGeometry(62, 66, 98, 102).rotateX(-Math.PI / 2)
  const pos = raw.attributes.position
  const { rng } = kit(16)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + rng() * 0.36,
      z = pos.getZ(i) + rng() * 0.36
    pos.setXYZ(i, x, field(x, z), z)
  }
  const geo = raw.toNonIndexed()
  raw.dispose()
  geo.computeVertexNormals()
  const verts = geo.attributes.position
  const colors = []
  const green = new THREE.Color('#97c45f'),
    dark = new THREE.Color('#3e8652'),
    far = new THREE.Color('#608f84')
  for (let i = 0; i < verts.count; i += 3) {
    const h = (verts.getY(i) + verts.getY(i + 1) + verts.getY(i + 2)) / 3
    const c = green
      .clone()
      .lerp(dark, Math.min(1, h / 3 + rng() * 0.24))
      .lerp(far, Math.max(0, Math.min(0.9, (h - 2.6) / 5)))
    c.multiplyScalar(0.92 + rng() * 0.17)
    for (let n = 0; n < 3; n++) colors.push(c.r, c.g, c.b)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  const hill = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
  )
  hill.receiveShadow = true
  return { hill, field }
}

function buildCity(route: RouteId) {
  const elements = kit(2756)
  const { box, pane, add, strip, build, rng, pick } = elements
  const { hill, field } = landscape(route)
  const sites = landmarks(elements)
  const historic = route === 'historic',
    north = route === 'mitad-mundo'
  const roads = '#f5e8cf'
  const reserved: Record<RouteId, Point[]> = {
    'full-city': [
      [3, -7],
      [1, -3],
      [3, -3],
      [-3, 1],
      [-1, 1],
      [1, 1],
      [-3, 5],
      [-1, 5],
      [-3, 7],
      [-1, 7],
      [-3, 9],
      [-1, 9],
      [3, 3],
    ],
    historic: [
      [3, -7],
      [1, -7],
      [1, -3],
      [-3, 1],
      [-3, 3],
      [-1, 3],
      [1, 5],
      [3, 5],
      [1, 7],
      [3, 7],
    ],
    'mitad-mundo': [
      [-1, 5],
      [1, 5],
      [1, -1],
      [3, -1],
      [1, 1],
      [3, 1],
      [5, -5],
      [-5, -5],
    ],
  }
  function tree(x: number, z: number, size = 0.52, y = 0.05, kind = '') {
    const colored = kind === 'jacaranda' || (!kind && rng() < 0.032)
    const c = colored ? pick(['#9c75c4', '#c18bca', '#b48cde']) : pick(foliage)
    if (size > 0.39) add('drum', '#71563c', x, y, z, 0.12 * size, 0.51 * size, 0.12 * size)
    if (kind === 'pine' || (!colored && !kind && rng() < 0.26)) {
      add(
        'cone',
        pick(['#287659', '#357a58', '#418858']),
        x,
        y + size * 0.23,
        z,
        size * 0.69,
        size * 1.44,
        size * 0.69,
      )
      add('cone', c, x, y + size * 0.68, z, size * 0.56, size * 1.08, size * 0.56)
    } else {
      add('sphere', c, x, y + 0.34 * size, z, size, size * (0.95 + rng() * 0.54), size, rng() * 3)
      if (size > 0.5)
        add(
          'sphere',
          c,
          x + 0.19 * size,
          y + 0.5 * size,
          z + 0.22 * size,
          0.65 * size,
          size * 0.88,
          size * 0.65,
        )
    }
  }
  function lamp(x: number, z: number) {
    add('drum', '#42535b', x, 0.041, z, 0.024, 0.295, 0.024)
    add('drum', '#325257', x, 0.307, z, 0.087, 0.031, 0.084)
    add('lamp', '#fff1bc', x, 0.334, z, 0.105, 0.131, 0.105)
    add('cone', '#3f5554', x, 0.449, z, 0.129, 0.064, 0.131)
  }

  function car(x: number, z: number, angle: number, color: string) {
    const dx = Math.cos(angle),
      dz = Math.sin(angle)
    const tx = (a: number, b: number) => x + dx * a + dz * b
    const tz = (a: number, b: number) => z + dx * b - dz * a
    box(color, x, 0.045, z, 0.242, 0.076, 0.113, angle)
    box('#366076', tx(0.008, 0), 0.107, tz(0.008, 0), 0.154, 0.057, 0.106, angle)
    box(color, tx(0.01, 0), 0.162, tz(0.01, 0), 0.099, 0.012, 0.108, angle)
    for (const sign of [-1, 1]) {
      for (const side of [-1, 1])
        add(
          'disc',
          '#41424a',
          tx(0.075 * sign, 0.056 * side),
          0.032,
          tz(0.075 * sign, 0.056 * side),
          0.052,
          0.052,
          0.018,
          angle,
        )
      add(
        'lamp',
        '#fff5d1',
        tx(0.118, sign * 0.034),
        0.079,
        tz(0.118, sign * 0.034),
        0.011,
        0.026,
        0.026,
        angle,
      )
    }
  }
  function home(x: number, z: number, w: number, d: number, h: number, detail: boolean) {
    const wall = pick(wallColors),
      tile = pick(clayColors),
      roofHeight = 0.096 + rng() * 0.1
    box(wall, x, 0.07, z, w, h, d)
    box(roofTile, x, h + 0.053, z, w + 0.052, 0.04, d + 0.05)
    add('hip', tile, x, h + 0.09, z, w + 0.065, roofHeight, d + 0.061)
    box(tile, x, h + roofHeight + 0.077, z, w * 0.37, 0.045, d * 0.37)
    if (!detail) return
    const windows = w > 0.52 ? 3 : 2
    for (let n = 0; n < windows; n++) {
      const xx = x + ((n + 0.5) / windows - 0.5) * w
      const paint = pick(['#2f6469', '#4b524f', '#47778b', '#71483c'])
      if (h > 0.4) pane(paint, xx, 0.07 + h * 0.59, z + d * 0.5, 0.081, h * 0.247, 0.028)
      pane(paint, xx, 0.08, z + d * 0.5, 0.082, Math.min(0.179, h * 0.56), 0.03)
    }
    for (const s of [-1, 1])
      pane('#4e666b', x - w * 0.5, 0.08 + h * 0.45, z + d * 0.22 * s, 0.022, 0.124, 0.085)
    if (h > 0.46 && rng() < 0.6) {
      box('#733c25', x, 0.04 + h * 0.58, z + d * 0.5, w * 0.89, 0.041, 0.128)
      box('#f9dbb0', x, 0.08 + h * 0.54, z + d * 0.5 + 0.06, w * 0.75, 0.052, 0.03)
    }
    if (rng() < 0.24) {
      const tint = pick(['#e7dfc8', '#bd8f77', '#d4b999'])
      box(tint, x - 0.17 * w, h + 0.154, z, 0.099, 0.178, 0.12)
      box('#6c5d50', x - 0.17 * w, h + 0.325, z, 0.125, 0.024, 0.14)
    }
    if (rng() < 0.23)
      box(pick(['#117e87', '#ffe698', '#dc502e']), x, 0.219, z + d * 0.51, w * 0.97, 0.045, 0.124)
  }
  function office(x: number, z: number, w: number, d: number, h: number) {
    const color = pick(['#70a1b2', '#5b8c9e', '#6f9d9c', '#4d8193', '#6b98af'])
    const concrete = pick(['#faedcd', '#d4e0d5', '#eff4dc', '#e3d4bd'])
    box(color, x, 0.08, z, w, h, d)
    const band = rng() < 0.64
    const curtain = rng() < 0.52
    for (let i = 0.22; i < h; i += 0.208) {
      if (band) box(concrete, x, i, z, w + 0.026, 0.049, d + 0.026)
      for (let k = 0; k < 3; k++)
        pane(color, x + w * (k - 1) * 0.285, i - 0.104, z + d / 2, 0.133, 0.081, 0.021)
      if (!band && i < h - 0.34) box(concrete, x, i, z + d * 0.47, w * 0.67, 0.041, 0.15)
    }
    if (curtain)
      for (let i = 0; i < 5; i++)
        box(concrete, x + (i - 2) * w * 0.215, 0.1, z + d * 0.51, 0.023, h, 0.046)
    for (const dx of [-1, 1]) box(concrete, x + dx * w * 0.41, 0.09, z, w * 0.08, h, d + 0.047)
    box(concrete, x, h + 0.078, z, w + 0.035, 0.065, d + 0.035)
    box(
      pick(['#96a9a0', '#d1c6b2', '#d9dfcd', '#98b485']),
      x - w * 0.16,
      h + 0.14,
      z,
      w * 0.45,
      0.11,
      d * 0.47,
    )
    if (h > 1.65) add('drum', '#f5eddb', x - w * 0.16, h + 0.24, z, 0.026, 0.3, 0.026)
  }
  // Streets, sidewalks and blocks share the same 2-unit grid as the itinerary.
  for (let x = -7; x <= 7; x += 2)
    for (let z = -13; z <= 13; z += 2) {
      if (north && z < -6) continue
      if (north && z < 4 && (x < -5 || x > 5) && rng() > 0.34) continue
      const vacant = reserved[route].some(([a, b]) => a === x && b === z)
      const far = Math.abs(z) > 9
      const modern = !historic && (north ? z >= 5 : z < -3)
      const park =
        (north && z < 4 && rng() < 0.52) || rng() < 0.11 || (!historic && x === -7 && z >= -5 && z <= 5)
      box(roads, x, 0.001, z, 1.999, 0.024, 1.999)
      box(sidewalk, x, 0.026, z, 1.759, 0.024, 1.759)
      if (!far) {
        lamp(x - 0.86, z + 0.806)
        if ((x + z) % 4 === 0) {
          for (let k = 0; k < 4; k++) {
            box('#fffefa', x + 0.795, 0.03, z + 0.915 + k * 0.056, 0.103, 0.005, 0.032)
            box('#fffefa', x + 0.919 + k * 0.056, 0.03, z + 0.758, 0.031, 0.005, 0.115)
          }
        }
        if (rng() < 0.67)
          car(x - 0.51 + rng() * 1.1, z + 0.945, 0, pick(['#40767b', '#f2ac21', '#df532d', '#fcead1']))
        if (rng() < 0.47)
          car(
            x + 0.94,
            z - 0.51 + rng() * 1.1,
            Math.PI * 0.5,
            pick(['#426493', '#d94c34', '#fcde51', '#efefde']),
          )
      }
      if (vacant) continue
      if (park) {
        box('#94be67', x, 0.049, z, 1.61, 0.034, 1.61)
        strip('#efe3c1', [x - 0.78, z - 0.78], [x + 0.78, z + 0.78], 0.097, 0.085)
        for (let i = 0; i < 9; i++) {
          const a = rng() * 1.41 - 0.7,
            b = rng() * 1.41 - 0.7
          if (Math.abs(a - b) > 0.21) tree(x + a, z + b, 0.37 + rng() * 0.37, 0.08)
        }
        continue
      }
      box('#dfc8a2', x, 0.052, z, 1.49, 0.016, 1.51)
      const rows = far || modern || rng() < 0.33 ? 2 : 3
      const courtyard = rows === 3 && rng() < 0.62
      for (let ix = 0; ix < rows; ix++)
        for (let iz = 0; iz < rows; iz++) {
          const xx = x + ((ix + 0.5) / rows - 0.5) * 1.56,
            zz = z + ((iz + 0.5) / rows - 0.5) * 1.56
          const w = ((0.79 + 0.18 * rng()) * 1.5) / rows,
            d = ((0.76 + 0.21 * rng()) * 1.5) / rows
          if (rng() < 0.17 || (courtyard && ix === 1 && iz === 1)) {
            tree(xx, zz, 0.45 + rng() * 0.12)
            continue
          }
          if (modern && rng() < 0.74)
            office(xx, zz, w, d, 0.47 + Math.pow(rng(), 1.25) * (z < -8 || north ? 1.92 : 1.35))
          else home(xx, zz, w, d, 0.18 + rng() * 0.37, !far && Math.abs(x) < 7)
        }
      for (let k = 0; k < 3; k++) tree(x - 0.65 + 0.63 * k, z + 0.77, 0.22 + rng() * 0.12)
      if (!far && rng() < 0.22) {
        const xx = x - 0.38 + rng() * 0.73
        box('#da8347', xx, 0.081, z + 0.767, 0.24, 0.14, 0.13)
        add('cone', pick(['#ffe166', '#29777e', '#eb4634']), xx, 0.221, z + 0.767, 0.33, 0.13, 0.33)
      }
    }
  for (let i = 0; i < 1480; i++) {
    const x = (rng() - 0.5) * 36,
      z = (rng() - 0.5) * 38
    if (Math.abs(x) < 8.2 && Math.abs(z) < 14.25 && !(north && z < -6.35)) continue
    const h = field(x, z)
    if (north && z < -6.24 && Math.hypot(x + 5, z + 10.4) < 5) {
      if (h > 0.43 && rng() < 0.67) tree(x, z, 0.27 + rng() * 0.36, h - 0.091, 'pine')
      continue
    }
    if (h > 0.38 && h < 2.45 && rng() < 0.27) {
      const w = 0.27 + rng() * 0.31
      box(pick(wallColors), x, h - 0.42, z, w, 0.61, w)
      add('hip', pick(clayColors), x, h + 0.19, z, w + 0.04, 0.14, w + 0.04)
    } else tree(x, z, 0.42 + rng() * 0.64, h - 0.124, 'pine')
  }
  if (!historic && !north) {
    sites.plaza(3, -7, false)
    sites.flag(3.7, 0.09, -7.58, 0.78)
    sites.park(2, -3)
    sites.basilica(-3, 1)
    sites.plaza(-1, 1, true)
    sites.church(1, 1, 'cathedral')
    sites.church(3, 3, 'franciscan')
    for (let i = 0; i < 43; i++) {
      const x = -3.67 + rng() * 3.31,
        z = 4.4 + rng() * 5.25
      if (Math.hypot(x + 1.98, z - 6.76) > 1.64) tree(x, z, 0.27 + rng() * 0.43)
    }
    for (let i = 0; i < 57; i++) {
      const a = i * 2.4,
        r = 1.92 + rng() * 0.118
      add(
        'sphere',
        pick(['#457d42', '#3c7840', '#80ad56']),
        -1.98 + r * Math.sin(a),
        0.058,
        6.76 + r * Math.cos(a),
        0.32,
        0.22 + rng() * 0.22,
        0.33,
      )
    }
    sites.panecillo(-1.98, 6.76)
  } else if (historic) {
    sites.plaza(3, -7, true)
    sites.church(1, -7, 'cathedral')
    sites.church(1, -3, 'baroque')
    sites.church(-3, 1, 'franciscan')
    sites.plaza(-3, 3, false)
    sites.plaza(-1, 3, true)
    for (let x = 0.48; x < 3.79; x += 0.51)
      for (const d of [-1, 1]) {
        const wallHeight = 0.64 + rng() * 0.2
        home(x, 6 + d * 0.58, 0.453, 0.73, wallHeight, true)
        const edge = 6 + d * 0.197
        box('#73543d', x, 0.385, edge, 0.429, 0.038, 0.124)
        box('#533b2e', x, 0.516, edge - d * 0.059, 0.439, 0.024, 0.02)
        for (let j = 0; j < 6; j++)
          box('#584032', x - 0.192 + j * 0.076, 0.4, edge - d * 0.058, 0.012, 0.116, 0.016)
        for (const side of [-1, 1]) {
          box('#30525a', x + side * 0.115, 0.42, edge + d * 0.021, 0.105, 0.147, 0.032)
          box('#a55038', x + side * 0.115, 0.463, edge - d * 0.06, 0.12, 0.049, 0.062)
          for (let k = 0; k < 4; k++)
            add(
              'sphere',
              pick(['#dd223e', '#be2341', '#6e9c4b']),
              x + side * 0.115 - 0.044 + k * 0.03,
              0.51,
              edge - d * 0.061,
              0.052,
              0.056,
              0.047,
            )
        }
        tree(x, 6 + d * 1.19, 0.32)
      }
    for (let i = 0; i < 10; i++) {
      strip('#976448', [0.74 + i * 0.3, 5.46], [0.76 + i * 0.3, 6.53], 0.014, 0.69)
      for (let k = 0; k < 5; k++)
        add(
          'cone',
          pick(['#e34536', '#19799b', '#ffd035']),
          0.74 + i * 0.3,
          0.64,
          5.63 + k * 0.17,
          0.08,
          0.09,
          0.08,
        )
    }
  } else {
    sites.lake(0, 5)
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const x = -5 + a * 0.66,
          z = -10.4 + b * 0.54
        box(pick(['#8fbc69', '#aed073', '#d0b459', '#759345']), x, 0.045, z, 0.614, 0.071, 0.507, 0.12)
        for (let k = 0; k < 4; k++)
          box('#94b970', x, 0.112, z - 0.185 + k * 0.111, 0.594, 0.018, 0.037, 0.12)
        if ((a - b) % 2 === 0) {
          box('#fbf3d6', x, 0.127, z, 0.21, 0.14, 0.175)
          add('hip', '#ad6343', x, 0.255, z, 0.25, 0.1, 0.199)
        }
      }
    strip('#e7d5a1', [-6.65, -11.96], [-4, -9.12], 0.083, 0.127)
    sites.equator(2, 0)
    sites.museum(5, -5)
    box('#8a613f', -5, 0.1, -5.5, 1.51, 0.2, 0.68)
    for (let j = 0; j < 8; j++) box('#79543a', -5.7 + j * 0.2, 0.3, -5.75, 0.055, 0.29, 0.055)
    box('#79543a', -5, 0.56, -5.75, 1.53, 0.054, 0.069)
  }
  const group = build()
  group.add(hill)
  return group
}

export function CityMap({ route, night }: { route: RouteId; night: boolean }) {
  const scene = useMemo(() => buildCity(route), [route])
  useLayoutEffect(() => {
    scene.traverse((item) => {
      if (!(item instanceof THREE.InstancedMesh)) return
      const mat = item.material as THREE.MeshStandardMaterial
      if (item.name === 'window') mat.emissive.set(night ? '#e59d49' : '#000000')
      if (item.name === 'lamp') mat.emissive.set(night ? '#ffe085' : '#000000')
    })
  }, [night, scene])
  useEffect(() => () => disposeCity(scene), [scene])
  return <primitive object={scene} />
}
