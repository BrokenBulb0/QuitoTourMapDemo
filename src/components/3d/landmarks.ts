import type { Kit } from './geometry'
import type { Point } from '../../types'

const cream = '#ffedcb',
  stone = '#e8cdac',
  clay = '#bd5436'
const glass = '#294557',
  blue = '#288c92',
  gilt = '#ffba43'
const roof = '#394d60',
  bronze = '#4a9187',
  ivory = '#fff8dc'

export function landmarks({ box, pane, add, strip, rng, pick }: Kit) {
  function flag(x: number, y: number, z: number, scale = 1) {
    add('drum', '#79614f', x, y, z, 0.022 * scale, 1.05 * scale, 0.022 * scale)
    add('sphere', gilt, x, y + 1.05 * scale, z, 0.056 * scale, 0.056 * scale, 0.056 * scale)
    let top = 0.98
    for (const [color, h] of [
      ['#ffcf35', 0.16],
      ['#18509e', 0.08],
      ['#dc3930', 0.08],
    ] as const) {
      top -= h
      for (let k = 0; k < 4; k++) {
        box(
          color,
          x + (0.07 + k * 0.137) * scale,
          y + (top + 0.014 * Math.sin(k * 2)) * scale,
          z + 0.035 * Math.sin(k * 1.5),
          0.16 * scale,
          h * scale,
          0.017,
          k % 3 === 1 ? -0.25 : 0.22,
        )
      }
    }
  }

  function cross(x: number, y: number, z: number, h = 0.26) {
    box(gilt, x, y, z, h * 0.12, h, h * 0.12)
    box(gilt, x, y + h * 0.59, z, h * 0.67, h * 0.12, h * 0.12)
  }

  function arch(x: number, y: number, z: number, w: number, h: number, c = glass, pointed = false) {
    const r = pointed ? w * 0.75 : w * 0.45
    pane(c, x, y, z, w, h - r, 0.027)
    if (pointed) add('spire', c, x, y + h - r, z, w, r, 0.027)
    else add('disc', c, x, y + h - r - w / 2, z, w, w, 0.028)
  }

  function windowPair(x: number, y: number, z: number, w: number, h: number, c = glass) {
    for (const d of [-1, 1]) arch(x + d * w * 0.24, y, z, w * 0.34, h, c, true)
  }

  function clock(x: number, y: number, z: number, r: number) {
    add('disc', roof, x, y - r, z, 2 * r, 2 * r, 0.048)
    add('disc', ivory, x, y - r * 0.84, z + 0.019, r * 1.68, r * 1.68, 0.053)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      box(
        roof,
        x + r * 0.684 * Math.sin(a),
        y - 0.008 + r * 0.684 * Math.cos(a),
        z + 0.054,
        0.015,
        0.016,
        0.012,
      )
    }
    box(roof, x, y, z + 0.05, 0.018, r * 0.62, 0.02)
    box(roof, x + r * 0.24, y, z + 0.05, r * 0.58, 0.018, 0.02)
  }

  // Twin clock towers, pointed lancets, transept, rose window and a rear spire.
  function basilica(x: number, z: number) {
    const rock = '#899396',
      light = '#c5c6ba',
      ledge = '#e2d3b6',
      dark = '#334054'
    box('#e8d4b6', x, 0.04, z, 1.82, 0.08, 1.8)
    box(rock, x, 0.1, z, 1.21, 0.91, 1.5)
    box(light, x, 0.1, z - 0.12, 1.66, 0.69, 0.54)
    add('hip', dark, x, 0.79, z - 0.12, 1.76, 0.34, 0.62)
    add('hip', roof, x, 1, z, 0.72, 0.5, 1.55)
    box(light, x, 0.15, z + 0.74, 0.77, 1.09, 0.13)
    add('spire', light, x, 1.24, z + 0.74, 0.77, 0.49, 0.13)
    cross(x, 1.7, z + 0.75, 0.18)
    for (let j = 0; j < 4; j++)
      box(ledge, x, 0.095 + j * 0.035, z + 0.88 - j * 0.025, 0.71 - j * 0.035, 0.044, 0.22)
    arch(x, 0.2, z + 0.818, 0.39, 0.56, dark, true)
    windowPair(x, 0.22, z + 0.84, 0.32, 0.44, '#ae6644')
    add('disc', dark, x, 0.8, z + 0.82, 0.38, 0.38, 0.05)
    add('trim', ledge, x, 0.79, z + 0.852, 0.409, 0.409, 0.2)
    add('trim', dark, x, 0.819, z + 0.863, 0.34, 0.34, 0.09)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      add(
        'lamp',
        j % 2 ? '#75b4bf' : '#f4b063',
        x + Math.sin(a) * 0.112,
        0.96 + Math.cos(a) * 0.112,
        z + 0.86,
        0.063,
        0.063,
        0.03,
      )
    }
    add('sphere', ledge, x, 0.95, z + 0.86, 0.08, 0.08, 0.032)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const at = z - 0.66 + i * 0.22
        box(light, x + side * 0.637, 0.1, at, 0.13, 0.81, 0.062)
        add('spire', dark, x + side * 0.637, 0.91, at, 0.14, 0.22, 0.11)
        box(dark, x + side * 0.611, 0.4, at + 0.105, 0.03, 0.4, 0.095)
      }
      const tx = x + side * 0.55,
        tz = z + 0.6
      box(rock, tx, 0.1, tz, 0.46, 1.94, 0.46)
      for (const d of [-1, 1])
        for (const e of [-1, 1]) {
          box(light, tx + d * 0.214, 0.1, tz + e * 0.21, 0.062, 2.08, 0.062)
          add('spire', dark, tx + d * 0.214, 2.18, tz + e * 0.21, 0.097, 0.24, 0.097)
        }
      for (const y of [0.69, 1.23, 1.66, 2.01]) box(ledge, tx, y, tz, 0.51, 0.051, 0.51)
      for (const y of [0.21, 0.78, 1.74]) windowPair(tx, y, tz + 0.242, 0.34, y > 1.5 ? 0.24 : 0.4)
      for (let i = 0; i < 2; i++)
        for (const d of [-1, 1])
          box(glass, tx + side * 0.237, 0.81 + i * 0.91, tz + d * 0.07, 0.028, 0.26, 0.074)
      for (const base of [0.71, 1.27, 1.68]) {
        for (const m of [-1, 0, 1])
          box(ledge, tx + m * 0.127, base - 0.057, tz + 0.248, 0.026, 0.111, 0.034)
      }
      for (const m of [-1, 1]) {
        box(light, tx + m * 0.174, 0.126, tz + 0.237, 0.042, 1.914, 0.037)
        add('spire', dark, tx + m * 0.135, 2.077, tz + 0.135, 0.11, 0.301, 0.11)
      }
      clock(tx, 1.47, tz + 0.243, 0.167)
      add('spire', dark, tx, 2.06, tz, 0.446, 0.77, 0.446)
      cross(tx, 2.81, tz, 0.18)
    }
    add('drum', rock, x, 0.92, z - 0.55, 0.46, 0.77, 0.46)
    add('cone', dark, x, 1.67, z - 0.55, 0.56, 0.88, 0.56)
    cross(x, 2.53, z - 0.55, 0.18)
  }

  function church(x: number, z: number, style: 'baroque' | 'franciscan' | 'cathedral') {
    const baroque = style === 'baroque',
      wall = baroque ? '#d3ad84' : ivory
    const tile = style === 'cathedral' ? '#348c87' : clay
    box(stone, x, 0.06, z, 1.72, 0.09, 1.7)
    box(wall, x, 0.15, z - 0.12, 1.4, 0.7, 1.28)
    add('hip', tile, x, 0.85, z - 0.12, 1.55, 0.35, 1.42)
    const towers = baroque ? [0] : [-1, 1]
    for (const side of towers) {
      const tx = x + 0.57 * side,
        tz = z + 0.47
      if (!baroque) {
        box(cream, tx, 0.14, tz, 0.34, 1.24, 0.4)
        box(stone, tx, 1.01, tz, 0.41, 0.075, 0.44)
        box(stone, tx, 1.34, tz, 0.39, 0.062, 0.42)
        arch(tx, 1.085, tz + 0.204, 0.15, 0.24)
        add('globe', tile, tx, 1.34, tz, 0.33, 0.27, 0.35)
        cross(tx, 1.59, tz, 0.18)
      }
    }
    const face = z + 0.58,
      w = baroque ? 1.28 : 0.87
    box(wall, x, 0.12, face, w, 0.91, 0.13)
    add('hip', wall, x, 1.02, face, w, 0.27, 0.16)
    for (let j = 0; j < 3; j++)
      box(stone, x, 0.1 + j * 0.032, face + 0.18 - j * 0.035, 1.33 - j * 0.12, 0.04, 0.32)
    for (const side of [-1, 1]) {
      for (const h of [0.32, 0.79]) {
        const px = x + side * w * 0.37
        arch(px, h, face + 0.085, 0.125, 0.22)
        add('drum', cream, px - 0.09, h - 0.045, face + 0.1, 0.055, 0.28, 0.055)
        add('drum', cream, px + 0.09, h - 0.045, face + 0.1, 0.055, 0.28, 0.055)
      }
    }
    arch(x, 0.18, face + 0.082, 0.27, 0.51, '#654434')
    arch(x, 0.77, face + 0.082, 0.172, 0.25, glass)
    box(stone, x, 0.67, face + 0.086, w + 0.046, 0.053, 0.14)
    box(stone, x, 1.017, face + 0.086, w + 0.046, 0.055, 0.14)
    cross(x, 1.25, face, 0.22)
    if (baroque) {
      for (const d of [-1, 1]) {
        for (let q = 0; q < 16; q++) {
          const y = 0.225 + q * 0.047
          add(
            'drum',
            q % 2 ? stone : cream,
            x + d * 0.257 + Math.sin(q * 1.07) * 0.014,
            y,
            face + 0.14,
            0.084,
            0.05,
            0.084,
          )
        }
        add('globe', cream, x + d * 0.254, 1.122, face + 0.074, 0.13, 0.09, 0.085)
        add('cone', cream, x + d * 0.254, 1.18, face + 0.074, 0.1, 0.22, 0.1)
      }
      for (const y of [0.224, 0.643, 1.081]) box('#c39467', x, y, face + 0.14, 1.32, 0.03, 0.053)
    }
    add('drum', wall, x, 1, z - 0.25, 0.66, 0.35, 0.65)
    add('globe', baroque ? blue : tile, x, 1.19, z - 0.25, 0.68, 0.62, 0.68)
    add('drum', cream, x, 1.75, z - 0.25, 0.14, 0.17, 0.14)
    cross(x, 1.89, z - 0.25, 0.2)
  }

  function panecillo(x: number, z: number) {
    for (let j = 0; j < 4; j++) {
      const size = 3.68 - j * 0.62
      add(
        'taper',
        ['#639952', '#76a951', '#8db856', '#a5c66c'][j],
        x,
        0.04 + j * 0.261,
        z,
        size,
        0.355,
        size * 0.97,
      )
    }
    for (let i = 0; i < 24; i++) {
      const a = Math.PI * 0.35 + i * 0.21,
        r = 1.73 - i * 0.038
      box('#e7cfa6', x + r * Math.cos(a), 0.16 + i * 0.042, z + r * Math.sin(a), 0.25, 0.067, 0.41, -a)
    }
    for (let i = 0; i < 4; i++)
      add(
        'drum',
        i % 2 ? '#b4a190' : stone,
        x,
        1.09 + i * 0.083,
        z,
        1.14 - i * 0.154,
        0.09,
        1.14 - i * 0.154,
      )
    add('taper', '#a0998a', x, 1.4, z, 0.65, 0.43, 0.65)
    add('drum', cream, x, 1.81, z, 0.53, 0.06, 0.53)
    add('globe', '#567881', x, 1.87, z, 0.44, 0.4, 0.44)
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      box('#725c4b', x + 0.278 * Math.sin(a), 1.548, z + 0.278 * Math.cos(a), 0.082, 0.122, 0.048, a)
    }
    add('ring', gilt, x, 1.865, z, 0.616, 0.06, 0.616)
    // Raised arms, layered robe and paired, individually tapered flight feathers.
    add('taper', bronze, x, 2.15, z, 0.48, 0.62, 0.44, 0, -0.1)
    add('taper', '#72aca0', x + 0.04, 2.57, z, 0.37, 0.35, 0.29, 0, 0.155)
    for (let k = 0; k < 10; k++) {
      const a = k * 0.6283
      add(
        'cone',
        k % 2 ? bronze : '#86b8ac',
        x + 0.19 * Math.cos(a),
        2.13,
        z + 0.177 * Math.sin(a),
        0.13,
        0.54,
        0.13,
        0,
        Math.cos(a) * 0.18,
      )
    }
    add('globe', '#72aaa0', x + 0.032, 2.87, z + 0.034, 0.222, 0.27, 0.2)
    add('globe', bronze, x + 0.015, 2.91, z - 0.011, 0.245, 0.25, 0.196)
    add('globe', '#a2d1c4', x + 0.03, 2.941, z + 0.137, 0.069, 0.077, 0.056)
    for (const side of [-1, 1]) {
      add('sphere', '#284948', x + 0.03 + side * 0.042, 2.996, z + 0.118, 0.022, 0.014, 0.019)
      add(
        'drum',
        bronze,
        x + side * 0.224,
        2.63,
        z + 0.095,
        0.088,
        0.34,
        0.095,
        0,
        side < 0 ? -0.91 : -1.38,
      )
      add(
        'drum',
        '#74aba0',
        x + side * 0.369,
        side < 0 ? 2.52 : 2.78,
        z + 0.146,
        0.077,
        0.23,
        0.089,
        0,
        side < 0 ? 0.5 : -0.4,
      )
      add('globe', '#98c5b0', x + side * 0.407, side < 0 ? 2.49 : 2.97, z + 0.14, 0.08, 0.091, 0.081)
      for (let j = 0; j < 8; j++) {
        const f = j / 7
        add(
          'taper',
          j % 2 ? '#8ec0b4' : '#6fa99e',
          x + side * (0.208 + 0.31 * f),
          2.41 + 0.267 * f,
          z - 0.125 - 0.05 * f,
          0.165,
          0.45 + f * 0.47,
          0.103,
          0,
          -side * (0.64 - 0.18 * f),
          -0.24,
        )
        add(
          'globe',
          j % 2 ? '#aad4c3' : '#87b8ad',
          x + side * (0.207 + 0.358 * f),
          2.459 + 0.328 * f,
          z - 0.005 - 0.044 * f,
          0.067,
          0.35 + 0.203 * f,
          0.072,
          0,
          -side * (0.75 - 0.21 * f),
        )
      }
    }
    add('ring', gilt, x, 3.12, z, 0.378, 0.026, 0.34)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6
      add('sphere', gilt, x + 0.19 * Math.cos(a), 3.12, z + 0.17 * Math.sin(a), 0.039, 0.05, 0.04)
    }
  }

  function equator(x: number, z: number) {
    box('#d9af82', x, 0.039, z, 3.58, 0.045, 3.57)
    box('#ffd23e', x, 0.089, z, 3.58, 0.018, 0.112)
    for (let n = 0; n < 4; n++)
      box(n % 2 ? '#aa8266' : '#e5c49c', x, 0.085 + n * 0.09, z, 1.92 - n * 0.22, 0.097, 1.92 - n * 0.22)
    // Four-sided taper built in courses so the stone joints catch the sun.
    for (let j = 0; j < 14; j++) {
      const w = 1.073 - j * 0.039
      box(j % 3 ? '#a5836d' : '#b8967a', x, 0.444 + j * 0.109, z, w, 0.108, w)
    }
    for (const side of [-1, 1]) {
      for (const d of [-1, 1]) {
        add(
          'block',
          '#d9b995',
          x + side * 0.43,
          0.43,
          z + d * 0.43,
          0.12,
          1.586,
          0.12,
          0,
          side * 0.16,
          -d * 0.16,
        )
      }
    }
    box('#513f37', x, 1.98, z, 0.75, 0.12, 0.75)
    box('#c6ac91', x, 2.1, z, 0.85, 0.11, 0.85)
    add('drum', '#463e3b', x, 2.21, z, 0.3, 0.17, 0.3)
    add('globe', '#565250', x, 2.34, z, 0.87, 0.87, 0.87)
    for (let i = 0; i < 5; i++) {
      const radius = 0.889 * Math.cos((i - 2) * 0.38)
      add('ring', '#c4ae8b', x, 2.763 + 0.435 * Math.sin((i - 2) * 0.38), z, radius, 0.025, radius)
    }
    for (let j = 0; j < 5; j++)
      add('ring', '#bd9f7b', x, 2.764, z, 0.9, 0.02, 0.9, j * 0.63, 0, Math.PI / 2)
    for (const [lng, lat, w, h] of [
      [-1.13, 0.64, 0.34, 0.21],
      [-0.74, 0.37, 0.19, 0.15],
      [-0.9, 0.12, 0.12, 0.14],
      [-0.66, -0.15, 0.204, 0.26],
      [-0.68, -0.42, 0.134, 0.231],
      [-0.74, -0.68, 0.096, 0.19],
      [0.68, 0.58, 0.28, 0.22],
      [0.49, 0.21, 0.22, 0.21],
      [0.51, -0.021, 0.16, 0.204],
      [0.42, -0.22, 0.1, 0.155],
    ]) {
      add(
        'sphere',
        '#b6a580',
        x + 0.433 * Math.sin(lng) * Math.cos(lat),
        2.776 + 0.43 * Math.sin(lat) - h * 0.5,
        z + 0.433 * Math.cos(lng) * Math.cos(lat),
        w,
        h,
        0.056,
        lng,
        0,
        -lat,
      )
    }
    for (const side of [-1, 1]) {
      for (const t of [-1, 1]) {
        box('#62924b', x + side * 1.28, 0.1, z + t * 0.93, 0.55, 0.051, 0.79)
        for (let i = 0; i < 6; i++) {
          add(
            'sphere',
            pick(['#c33c39', '#edaf44', '#efefcf']),
            x + side * (1.19 + (i % 2) * 0.205),
            0.155,
            z + t * (0.62 + Math.floor(i / 2) * 0.235),
            0.16,
            0.16,
            0.16,
          )
        }
      }
    }
    for (const offset of [-1.45, 1.45]) flag(x + offset, 0.09, z + 0.84, 0.77)
  }

  function cafe(x: number, z: number) {
    const shades = ['#e04031', '#fabd3b', '#00796f', '#dc6039']
    for (let i = 0; i < 4; i++) {
      const xx = x + (i % 2 ? 0.53 : -0.53),
        zz = z + (i > 1 ? 0.5 : -0.5)
      add('drum', '#593e2b', xx, 0.079, zz, 0.035, 0.346, 0.035)
      add('drum', '#bf8054', xx, 0.18, zz, 0.202, 0.028, 0.202)
      add('cone', shades[i], xx, 0.407, zz, 0.46, 0.147, 0.46)
      add('drum', '#fff9dc', xx, 0.399, zz, 0.469, 0.023, 0.469)
      for (const side of [-1, 1]) {
        box('#855739', xx + side * 0.167, 0.08, zz, 0.086, 0.074, 0.114)
        box('#623f2e', xx + side * 0.2, 0.14, zz, 0.026, 0.095, 0.11)
      }
    }
    // Four freestanding letters at the north side of the plaza.
    const letters = [
      ['111', '100', '110', '100', '100'],
      ['111', '101', '101', '101', '111'],
      ['111', '100', '100', '100', '111'],
      ['101', '101', '111', '101', '101'],
    ]
    for (let l = 0; l < letters.length; l++) {
      letters[l].forEach((line, j) =>
        [...line].forEach((c, i) => {
          if (c === '1')
            box(
              '#ffcb36',
              x + (l - 1.5) * 0.293 + i * 0.062 - 0.062,
              0.115 + 0.062 * (4 - j),
              z - 0.677,
              0.064,
              0.064,
              0.082,
            )
        }),
      )
    }
    box('#574839', x, 0.084, z - 0.67, 1.21, 0.04, 0.154)
    for (const s of [-1, 1]) {
      box('#38434a', x + s * 0.66, 0.08, z - 0.7, 0.045, 0.57, 0.05)
      add('lamp', '#fff4c2', x + s * 0.66, 0.647, z - 0.7, 0.086, 0.104, 0.086)
    }
    box('#413a34', x, 0.56, z - 0.7, 1.34, 0.034, 0.046)
    for (let i = 0; i < 9; i++)
      add('lamp', '#ffd172', x + (i - 4) * 0.14, 0.49, z - 0.7, 0.045, 0.07, 0.045)
  }

  function plaza(x: number, z: number, statue: boolean) {
    box('#e9d4b7', x, 0.052, z, 1.67, 0.031, 1.68)
    if (statue) {
      for (const d of [-1, 1])
        for (const e of [-1, 1]) {
          box('#81ae57', x + d * 0.51, 0.09, z + e * 0.51, 0.46, 0.06, 0.47)
          add('globe', '#4a934e', x + d * 0.51, 0.22, z + e * 0.51, 0.38, 0.53, 0.38)
        }
      for (let j = 0; j < 3; j++)
        box('#b5a291', x, 0.09 + j * 0.051, z, 0.55 - 0.11 * j, 0.06, 0.55 - 0.11 * j)
      add('drum', cream, x, 0.24, z, 0.146, 0.69, 0.146)
      add('globe', bronze, x, 0.88, z, 0.24, 0.15, 0.24)
      add('taper', bronze, x, 0.99, z, 0.14, 0.26, 0.13)
      add('sphere', bronze, x, 1.24, z, 0.095, 0.11, 0.095)
      flag(x + 0.2, 0.99, z, 0.47)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        add(
          'drum',
          '#414746',
          x + 0.409 * Math.cos(a),
          0.09,
          z + 0.409 * Math.sin(a),
          0.024,
          0.13,
          0.024,
        )
      }
      add('ring', '#414746', x, 0.21, z, 0.886, 0.025, 0.886)
      for (const s of [-1, 1]) {
        box('#644832', x + s * 0.67, 0.16, z, 0.12, 0.029, 0.32)
        box('#684734', x + s * 0.74, 0.16, z, 0.023, 0.13, 0.33)
        for (const d of [-1, 1]) {
          add('lamp', '#f9c866', x + s * 0.29, 0.39, z + d * 0.65, 0.074, 0.115, 0.074)
          add('drum', '#345745', x + s * 0.29, 0.08, z + d * 0.65, 0.026, 0.32, 0.026)
        }
      }
    } else {
      cafe(x, z)
      add('drum', stone, x, 0.08, z, 0.73, 0.105, 0.73)
      add('drum', '#54b7cc', x, 0.19, z, 0.62, 0.026, 0.62)
      add('drum', cream, x, 0.213, z, 0.085, 0.245, 0.085)
      add('globe', '#8ad5d8', x, 0.43, z, 0.28, 0.08, 0.28)
    }
  }
  function park(x: number, z: number) {
    box('#9bc45d', x, 0.053, z, 3.55, 0.037, 1.65)
    for (const side of [-1, 1])
      strip('#ebd4a5', [x - 1.72, z - side * 0.82], [x + 1.72, z + side * 0.82], 0.108, 0.092)
    strip('#ecdba9', [x - 1.73, z], [x + 1.73, z], 0.11, 0.096)
    add('drum', ivory, x, 0.094, z, 0.78, 0.044, 0.78)
    add('drum', '#53c1c6', x, 0.139, z, 0.66, 0.012, 0.66)
    add('taper', '#739489', x, 0.152, z, 0.091, 0.22, 0.091)
    add('drum', '#a9e1dd', x, 0.371, z, 0.26, 0.04, 0.26)
    for (let n = 0; n < 2; n++) {
      const ax = x - 1.28 + n * 0.51
      box('#ada390', ax, 0.085, z + 0.73, 0.14, 0.51, 0.17)
      box(stone, ax, 0.47, z + 0.73, 0.18, 0.08, 0.21)
    }
    add('arch', '#b2a690', x - 1.025, 0.19, z + 0.73, 0.62, 0.58, 0.92)
    box('#c7b599', x - 1.025, 0.76, z + 0.73, 0.75, 0.098, 0.208)
    for (let i = 0; i < 25; i++) {
      const s = i % 2 ? 1 : -1,
        cx = x - 1.54 + rng() * 3
      const cz = z + s * (0.31 + 0.41 * rng())
      if ((cx < x - 0.59 && s > 0) || Math.hypot(cx - x, cz - z) < 0.53) continue
      add('drum', '#876549', cx, 0.09, cz, 0.055, 0.24, 0.055)
      add('globe', pick(['#418c53', '#77b94e', '#528d58', '#277b50']), cx, 0.24, cz, 0.31, 0.41, 0.31)
    }
  }

  function lake(x: number, z: number) {
    box('#7eb75d', x, 0.055, z, 3.62, 0.035, 1.72)
    add('drum', '#e9d4a1', x, 0.091, z, 2.81, 0.029, 1.265)
    add('drum', '#4eb1b5', x, 0.115, z, 2.65, 0.022, 1.115)
    for (let i = 0; i < 26; i++) {
      const tx = rng() * 2 - 1
      box('#8cd3c1', x + tx, 0.1378, z + (rng() - 0.5) * 0.71, 0.08 + rng() * 0.08, 0.004, 0.018)
    }
    for (const d of [-1, 1]) {
      const cx = x + 0.54 * d,
        cz = z + 0.2 * d
      add('taper', d > 0 ? '#ef5333' : '#ffcd46', cx, 0.137, cz, 0.33, 0.07, 0.17)
      add('drum', cream, cx, 0.198, cz, 0.196, 0.012, 0.107)
      add('sphere', d > 0 ? blue : clay, cx + 0.03, 0.205, cz, 0.065, 0.07, 0.06)
      add('sphere', stone, cx + 0.032, 0.266, cz, 0.056, 0.056, 0.056)
      for (let k = 0; k < 6; k++)
        box('#b08957', x + d * (1.61 - 0.095 * k), 0.121, z, 0.091, 0.033, 0.262)
      for (const t of [-1, 1])
        for (let i = 0; i < 8; i++) {
          const px = x + d * (0.15 + i * 0.2),
            pz = z + t * (0.61 + rng() * 0.149)
          add('drum', '#855239', px, 0.092, pz, 0.039, 0.21, 0.039)
          add(
            'globe',
            pick(['#377b4a', '#529358', '#91b947']),
            px,
            0.246,
            pz,
            0.246,
            0.268 + rng() * 0.33,
            0.238,
          )
        }
    }
  }

  function museum(x: number, z: number) {
    box('#bab562', x, 0.04, z, 1.72, 0.056, 1.75)
    const huts: Point[] = [
      [-0.46, -0.4],
      [0.4, -0.34],
      [0.48, 0.36],
    ]
    for (const [a, b] of huts) {
      add('drum', '#e1a766', x + a, 0.1, z + b, 0.5, 0.42, 0.5)
      add('cone', '#99653b', x + a, 0.5, z + b, 0.74, 0.42, 0.74)
      box('#694332', x + a, 0.1, z + b + 0.24, 0.155, 0.3, 0.043)
      add('drum', '#74432a', x + a, 0.51, z + b, 0.735, 0.051, 0.735)
      for (let i = 0; i < 15; i++) {
        const angle = (i * Math.PI) / 7.5
        box(
          i % 2 ? '#df9d58' : '#ca834c',
          x + a + 0.243 * Math.sin(angle),
          0.12,
          z + b + 0.243 * Math.cos(angle),
          0.053,
          0.37,
          0.035,
          angle,
        )
      }
    }
    add('drum', stone, x - 0.38, 0.1, z + 0.4, 0.47, 0.08, 0.47)
    add('drum', '#615447', x - 0.38, 0.18, z + 0.4, 0.03, 0.41, 0.03)
    flag(x - 0.73, 0.09, z + 0.73, 0.67)
    box('#e35739', x, 0.108, z, 0.05, 0.024, 1.72)
    for (let i = 0; i < 22; i++) {
      const xx = x - 0.8 + 0.25 * rng(),
        zz = z - 0.8 + rng() * 1.28
      add(
        'sphere',
        pick(['#41673e', '#88a74c', '#79ba58']),
        xx,
        0.096,
        zz,
        0.21,
        0.2 + rng() * 0.19,
        0.2,
      )
    }
  }
  return { basilica, church, panecillo, equator, flag, park, museum, plaza, lake }
}
