import { useEffect, useRef } from 'react'
import { useStore, currentLabel } from '../../store/useStore'
import type { TourRoute, TourStop, Language } from '../../types'
import { Icon } from './Icon'
import { LanguageToggle } from './LanguageToggle'

export function Stats({ tour, lang }: { tour: TourRoute; lang: Language }) {
  const hours = Math.floor(tour.duration / 60),
    mins = tour.duration % 60
  return (
    <div className="stats">
      <span>
        <Icon name="clock" size={17} />
        {hours} h{mins ? ' ' + mins + ' min' : ''}
      </span>
      <span>
        <Icon name="pin" size={17} />
        {tour.stops.length} {lang === 'en' ? 'stops' : 'paradas'}
      </span>
      <span title={lang === 'en' ? 'Illustrative fare' : 'Tarifa ilustrativa'}>
        <Icon name="ticket" size={17} />${tour.price} USD
      </span>
    </div>
  )
}

function Play() {
  const playing = useStore((s) => s.playing),
    play = useStore((s) => s.play),
    lang = useStore((s) => s.language)
  const phase = useStore((s) =>
    s.progress >= s.tour.stops.length - 1 ? 'ended' : s.progress > 0 ? 'mid' : 'start',
  )
  const en = lang === 'en'
  const words = playing
    ? en
      ? 'Pause tour'
      : 'Pausar recorrido'
    : phase === 'mid'
      ? en
        ? 'Resume tour'
        : 'Continuar recorrido'
      : phase === 'ended'
        ? en
          ? 'Replay tour'
          : 'Repetir recorrido'
        : en
          ? 'Play tour'
          : 'Iniciar recorrido'
  return (
    <button className="primary play-btn" onClick={play}>
      <Icon name={playing ? 'pause' : 'play'} size={18} />
      {words}
    </button>
  )
}
function TripProgress() {
  const pct = useStore((s) => (s.progress / (s.tour.stops.length - 1)) * 100)
  return (
    <div className="track" aria-hidden="true">
      <div style={{ height: pct + '%' }} />
    </div>
  )
}
function Plan({ tour, lang }: { tour: TourRoute; lang: Language }) {
  const show = useStore((s) => s.show),
    open = useStore((s) => s.open)
  const highlight = useStore((s) => s.highlight),
    hover = useStore((s) => s.hover)
  const active = useStore(currentLabel),
    en = lang === 'en'
  return (
    <>
      <div className="tour-heading">
        <img key={tour.id} className="cover" src={tour.cover} alt="" fetchPriority="high" />
        <div className="summary">
          <button className="link routes" onClick={() => open('routes')}>
            <Icon name="route" size={17} />
            {en ? 'Change tour' : 'Cambiar ruta'} <Icon name="down" size={15} />
          </button>
          <h1>{tour.title[lang]}</h1>
          <Stats tour={tour} lang={lang} />
        </div>
      </div>
      <div className="action-bar">
        <Play />
        <button
          className="icon border"
          onClick={() => open('share')}
          aria-label={en ? 'Share tour' : 'Compartir ruta'}
          title={en ? 'Share tour' : 'Compartir ruta'}
        >
          <Icon name="share" size={19} />
        </button>
      </div>
      <section className="itinerary">
        <h2>{en ? 'Tour stops' : 'Paradas del recorrido'}</h2>
        <div className="stop-list">
          <TripProgress />
          {tour.stops.map((item, i) => (
            <button
              key={item.id}
              className={'stop-row' + (item.id === highlight ? ' highlight' : '')}
              aria-current={active === item.id ? 'step' : undefined}
              onMouseEnter={() => hover(item.id)}
              onMouseLeave={() => hover(null)}
              onFocus={() => hover(item.id)}
              onBlur={() => hover(null)}
              onClick={() => show(tour, item)}
            >
              <span className="station">{i + 1}</span>
              <img src={item.image} alt="" />
              <span className="stop-title">
                {item.name[lang]}
                <small>{item.duration} min</small>
              </span>
              <Icon name="next" size={16} />
            </button>
          ))}
        </div>
      </section>
      <button className="note" onClick={() => open('info')}>
        <Icon name="info" size={15} />
        {en ? 'Sample route and fare' : 'Recorrido y tarifa de ejemplo'}
      </button>
    </>
  )
}

function Detail({ tour, stop, lang }: { tour: TourRoute; stop: TourStop; lang: Language }) {
  const show = useStore((s) => s.show),
    open = useStore((s) => s.open),
    en = lang === 'en'
  const index = tour.stops.indexOf(stop)
  const maps =
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(stop.place + ', Quito, Ecuador')
  return (
    <div className="detail">
      <button className="link back" onClick={() => show(tour)}>
        <Icon name="prev" size={15} />
        {tour.title[lang]}
      </button>
      <div className="place-photo">
        <img key={stop.id} src={stop.image} alt={stop.name[lang]} />
      </div>
      <div className="place-heading">
        <div>
          <div className="place-meta">
            {en ? 'Stop' : 'Parada'} {index + 1} {en ? 'of' : 'de'} {tour.stops.length} <span />{' '}
            <Icon name="clock" size={15} />
            {stop.duration} min
          </div>
          <h1>{stop.name[lang]}</h1>
        </div>
        <button
          className="icon border"
          onClick={() => open('share')}
          aria-label={en ? 'Share stop' : 'Compartir parada'}
        >
          <Icon name="share" size={19} />
        </button>
      </div>
      <p>{stop.description[lang]}</p>
      <a className="link maps" rel="noopener noreferrer" target="_blank" href={maps}>
        <Icon name="map" size={18} />
        {en ? 'Open in Google Maps' : 'Abrir en Google Maps'}
      </a>
      <div className="detail-nav">
        <button className="secondary" onClick={() => show(tour, tour.stops[index - 1] ?? null)}>
          {index === 0 ? (en ? 'All stops' : 'Paradas') : en ? 'Previous' : 'Anterior'}
        </button>
        <button className="primary" onClick={() => show(tour, tour.stops[index + 1] ?? null)}>
          {index === tour.stops.length - 1
            ? en
              ? 'Finish tour'
              : 'Finalizar'
            : en
              ? 'Next stop'
              : 'Siguiente'}
        </button>
      </div>
    </div>
  )
}

export function TourPanel() {
  const tour = useStore((s) => s.tour),
    stop = useStore((s) => s.stop),
    lang = useStore((s) => s.language)
  const open = useStore((s) => s.open),
    expand = useStore((s) => s.expand),
    expanded = useStore((s) => s.expanded)
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scroll.current?.scrollTo(0, 0)
  }, [tour, stop])
  const en = lang === 'en'
  return (
    <>
      <header className="masthead">
        <button
          className="wordmark"
          onClick={() => open('routes')}
          aria-label={en ? 'Quito tour map' : 'Mapa turístico de Quito'}
        >
          <img src="./favicon.svg" alt="" />
          <strong>Quito</strong>
          <span>{en ? 'Tour map' : 'Mapa turístico'}</span>
        </button>
        <LanguageToggle />
      </header>
      <aside
        aria-label={en ? 'Itinerary' : 'Itinerario'}
        className={'sidebar' + (expanded ? ' expanded' : '') + (stop ? ' has-stop' : '')}
      >
        <button className="sheet-tab" aria-expanded={expanded} onClick={() => expand(!expanded)}>
          <span />
          {expanded
            ? en
              ? 'Show map'
              : 'Ver mapa'
            : stop
              ? en
                ? 'Stop details'
                : 'Ver detalles'
              : en
                ? 'View stops'
                : 'Ver paradas'}
          <Icon name={expanded ? 'down' : 'up'} size={15} />
        </button>
        <div className="scroll" ref={scroll}>
          {stop ? <Detail tour={tour} stop={stop} lang={lang} /> : <Plan tour={tour} lang={lang} />}
        </div>
      </aside>
    </>
  )
}
