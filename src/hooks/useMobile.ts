import { useSyncExternalStore } from 'react'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function watchMotion(update: () => void) {
  reduced.addEventListener('change', update)
  return () => reduced.removeEventListener('change', update)
}
export const useReducedMotion = () => useSyncExternalStore(watchMotion, () => reduced.matches)
