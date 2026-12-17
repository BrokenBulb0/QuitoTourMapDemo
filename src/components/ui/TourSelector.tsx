import { useStore } from '../../store/useStore'
import { tours } from '../../data/tours'
import { Stats } from './TourPanel'
import { Icon } from './Icon'

export function TourSelector() {
  const lang = useStore((s) => s.language),
    current = useStore((s) => s.tour),
    show = useStore((s) => s.show)
  return (
    <div className="tour-choices">
      {tours.map((tour) => (
        <button key={tour.id} aria-pressed={current === tour} onClick={() => show(tour)}>
          <img src={tour.cover} alt="" />
          <span className="choice-description">
            <strong>
              <span style={{ background: tour.color }} />
              {tour.title[lang]}
              {current === tour && <Icon name="check" size={19} />}
            </strong>
            <span>{tour.description[lang]}</span>
            <Stats tour={tour} lang={lang} />
          </span>
        </button>
      ))}
    </div>
  )
}
