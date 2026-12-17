import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import { useStore } from './store/useStore'
import { Map } from './components/3d/Map'
import { TourPanel } from './components/ui/TourPanel'
import { Overlay } from './components/ui/Overlay'
import './App.css'

function App() {
  const tour = useStore((s) => s.tour),
    stop = useStore((s) => s.stop),
    lang = useStore((s) => s.language)
  const playing = useStore((s) => s.playing),
    tick = useStore((s) => s.tick),
    restore = useStore((s) => s.restore)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title =
      (stop?.name[lang] ?? tour.title[lang]) +
      ' · Quito ' +
      (lang === 'en' ? 'Tour Map' : 'Mapa turístico')
  }, [lang, stop, tour])
  useEffect(() => {
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [restore])
  useEffect(() => {
    if (!playing) return
    let last = performance.now(),
      request = 0
    const step = (now: number) => {
      if (now - last >= 32) {
        tick(Math.min(0.115, (now - last) / 1000))
        last = now
      }
      request = requestAnimationFrame(step)
    }
    request = requestAnimationFrame(step)
    return () => cancelAnimationFrame(request)
  }, [playing, tick])
  return (
    <main className="app" style={{ '--route': tour.color } as CSSProperties}>
      <TourPanel />
      <Map />
      <Overlay />
    </main>
  )
}
export default App
