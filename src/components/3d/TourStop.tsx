import { useStore, currentLabel } from '../../store/useStore'
import type { TourStop as Place, Point } from '../../types'
export function TourStop({
  item,
  index,
  point,
  compact,
  hidden,
}: {
  item: Place
  index: number
  point: Point
  compact: boolean
  hidden: boolean
}) {
  const lang = useStore((s) => s.language),
    show = useStore((s) => s.show),
    tour = useStore((s) => s.tour)
  const hover = useStore((s) => s.hover),
    hovered = useStore((s) => s.highlight === item.id)
  const marked = useStore(currentLabel) === item.id
  const label = item.name[lang]
  return (
    <button
      className={
        'marker' + (marked || hovered ? ' marked' : '') + (compact && !hovered ? ' compact' : '')
      }
      hidden={hidden}
      aria-pressed={marked}
      aria-label={(lang === 'en' ? 'Show ' : 'Ver ') + label}
      data-stop={item.id}
      style={{ left: point[0], top: point[1] }}
      onMouseEnter={() => hover(item.id)}
      onFocus={() => hover(item.id)}
      onMouseLeave={() => hover(null)}
      onBlur={() => hover(null)}
      onClick={() => show(tour, item)}
    >
      <span className="flag">
        <span>{index + 1}</span>
        <b>{label}</b>
      </span>
      <span className="pin-foot" />
    </button>
  )
}
