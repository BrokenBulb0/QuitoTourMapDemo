import { create } from 'zustand'
import { readLink, tourLink } from '../data/tours'
import type { Language, TourRoute, TourStop } from '../types'

type Panel = 'routes' | 'info' | 'share' | null
interface Explorer {
  tour: TourRoute
  stop: TourStop | null
  language: Language
  panel: Panel
  expanded: boolean
  playing: boolean
  progress: number
  highlight: string | null
  open: (panel: Panel) => void
  show: (tour: TourRoute, stop?: TourStop | null) => void
  setLanguage: (language: Language) => void
  expand: (expanded: boolean) => void
  hover: (id: string | null) => void
  play: () => void
  tick: (seconds: number) => void
  restore: () => void
}

export const useStore = create<Explorer>((set, get) => ({
  ...readLink(location.search),
  panel: null,
  expanded: false,
  playing: false,
  progress: 0,
  highlight: null,
  open: (panel) => set(panel ? { panel, playing: false, highlight: null } : { panel }),
  expand: (expanded) => set({ expanded }),
  hover: (highlight) => set({ highlight }),
  show: (tour, stop = null) => {
    const url = tourLink(tour.id, stop?.id ?? null, get().language)
    if (location.search !== url) history.pushState(null, '', url)
    set({ tour, stop, panel: null, expanded: false, playing: false, progress: 0, highlight: null })
  },
  restore: () =>
    set({
      ...readLink(location.search),
      panel: null,
      expanded: false,
      playing: false,
      progress: 0,
      highlight: null,
    }),
  setLanguage: (language) => {
    const { tour, stop } = get()
    history.replaceState(null, '', tourLink(tour.id, stop?.id ?? null, language))
    set({ language })
  },
  play: () => {
    const { playing, progress, tour } = get()
    set({
      playing: !playing,
      expanded: false,
      progress: progress >= tour.stops.length - 1 ? 0 : progress,
    })
  },
  tick: (seconds) => {
    const { playing, tour, progress } = get()
    if (!playing) return
    const end = tour.stops.length - 1,
      next = progress + seconds / 7
    set({ progress: Math.min(end, next), playing: next < end })
  },
}))

export const currentLabel = (s: Explorer) =>
  s.stop?.id ?? (s.progress > 0 || s.playing ? s.tour.stops[Math.round(s.progress)]?.id : null)
