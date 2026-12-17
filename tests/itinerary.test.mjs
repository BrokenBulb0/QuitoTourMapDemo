import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { tours, tourLink, readLink } from '../src/data/tours.ts'
import { itinerary, baseView, mapScale, project, translate, stopView } from '../src/mapMath.ts'
import { photos } from '../src/data/photos.ts'
import { kit, disposeCity } from '../src/components/3d/geometry.ts'
import { landmarks } from '../src/components/3d/landmarks.ts'

const close = (a, b) => assert(Math.abs(a - b) < 1e-6)
test('all routes have distinct stops, complete copy and local, credited images', () => {
  assert.equal(tours.length, 3)
  const stops = tours.flatMap((t) => t.stops)
  assert.equal(new Set(stops.map((s) => s.id)).size, 12)
  for (const item of [...tours, ...stops]) {
    const file = item.image || item.cover
    assert(statSync('public/' + file).size > 12000)
    assert(
      photos.some(
        (p) =>
          file.endsWith('/' + p.id + '.jpg') &&
          p.license &&
          p.author &&
          p.src.startsWith('https://commons.wikimedia.org/'),
      ),
    )
    for (const language of ['en', 'es']) {
      assert((item.name || item.title)[language])
      assert(item.description[language].length > 30)
    }
  }
})

for (const tour of tours) {
  test(tour.id + ' shares both languages and rejects an unrelated stop', () => {
    for (const lang of ['en', 'es'])
      for (const item of [null, ...tour.stops]) {
        const link = tourLink(tour.id, item?.id, lang)
        assert.deepEqual(readLink(link), { tour, stop: item, language: lang })
      }
    assert.equal(readLink('?tour=' + tour.id + '&stop=invalid').stop, null)
  })
  test(tour.id + ' visits each stop in sequence and takes finite, evenly spaced steps', () => {
    const route = itinerary(tour)
    assert.equal(route.legs.length, tour.stops.length - 1)
    for (const [i, stop] of tour.stops.entries()) {
      const { p } = route.at(i)
      close(p[0], stop.position[0])
      close(p[1], stop.position[1])
      const view = stopView(stop.id, baseView)
      assert(Object.values(view).every(Number.isFinite))
      assert(view.zoom > baseView.zoom)
    }
    for (const leg of route.legs) {
      let previous = leg.sample(0)
      for (let j = 1; j <= 500; j++) {
        const p = leg.sample(j / 500)
        const distance = Math.hypot(p[0] - previous[0], p[1] - previous[1])
        assert(distance > 0 && distance <= leg.length / 500 + 0.000001)
        previous = p
      }
    }
  })
  test(tour.id + ' fits all pins on phones and desktops', () => {
    for (const [w, h] of [
      [320, 340],
      [390, 525],
      [768, 768],
      [1280, 820],
    ]) {
      const scale = mapScale(w, h)
      for (const { position } of tour.stops) {
        const [x, y] = project(position, baseView, scale, w, h)
        assert(x > 24 && y > 41 && x < w - 22 && y < h - 24)
        const moved = translate(baseView, 14, -8, scale)
        const [u, v] = project(position, moved, scale, w, h)
        close(u, x + 14)
        close(v, y - 8)
      }
    }
  })
}
test('invalid links return to the overview safely', () => {
  assert.deepEqual(readLink('?tour=missing&stop=mm-3&lang=xxx'), {
    tour: tours[0],
    stop: null,
    language: 'en',
  })
})
test('landmark models batch their geometry and have finite transforms', () => {
  const pieces = kit(39),
    places = landmarks(pieces)
  places.panecillo(-3, 5)
  places.equator(2, 0)
  places.basilica(-3, 1)
  places.church(5, -1, 'baroque')
  const group = pieces.build()
  assert(group.children.length <= 16)
  assert(group.children.reduce((sum, m) => sum + m.count, 0) > 400)
  for (const mesh of group.children) {
    assert(mesh.instanceMatrix.array.every(Number.isFinite))
    assert(mesh.boundingSphere.radius > 0)
    if (mesh.name === 'drum') {
      mesh.geometry.computeBoundingBox()
      const { min, max } = mesh.geometry.boundingBox
      close(max.y - min.y, 1)
    }
  }
  disposeCity(group)
})
