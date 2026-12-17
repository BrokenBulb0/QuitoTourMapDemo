import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store/useStore'
import { tourLink } from '../../data/tours'
import { TourSelector } from './TourSelector'
import { HelpHint } from './HelpHint'
import { Icon } from './Icon'

function Share() {
  const tour = useStore((s) => s.tour),
    stop = useStore((s) => s.stop),
    lang = useStore((s) => s.language)
  const en = lang === 'en'
  const [state, set] = useState<'ready' | 'copied' | 'select'>('ready')
  const input = useRef<HTMLInputElement>(null)
  const link = new URL(tourLink(tour.id, stop?.id ?? null, lang), location.href).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      set('copied')
    } catch {
      input.current?.select()
      set('select')
    }
  }
  return (
    <div className="share-content">
      <p>
        {stop ? stop.name[lang] + ' · ' : ''}
        {tour.title[lang]}
      </p>
      <input
        ref={input}
        value={link}
        readOnly
        aria-label={en ? 'Share link' : 'Enlace'}
        onFocus={(e) => e.currentTarget.select()}
      />
      <button className="primary" onClick={copy}>
        <Icon name={state === 'copied' ? 'check' : 'copy'} />
        {state === 'copied' ? (en ? 'Copied' : 'Copiado') : en ? 'Copy link' : 'Copiar enlace'}
      </button>
      {state === 'select' && (
        <p role="status">
          {en ? 'Select and copy the address above.' : 'Selecciona y copia el enlace.'}
        </p>
      )}
    </div>
  )
}
export function Overlay() {
  const panel = useStore((s) => s.panel),
    open = useStore((s) => s.open),
    en = useStore((s) => s.language) === 'en'
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (panel) {
      dialog.showModal()
      dialog.scrollTop = 0
    } else dialog.close()
  }, [panel])
  return (
    <dialog
      aria-labelledby="panel-title"
      ref={ref}
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) open(null)
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="panel-title">
            {panel === 'routes'
              ? en
                ? 'Choose a tour'
                : 'Elige un recorrido'
              : panel === 'share'
                ? en
                  ? 'Share this view'
                  : 'Comparte esta vista'
                : en
                  ? 'Map guide'
                  : 'Guía del mapa'}
          </h2>
          <button className="icon" aria-label={en ? 'Close' : 'Cerrar'} onClick={() => open(null)}>
            <Icon name="close" />
          </button>
        </div>
        {panel === 'routes' && <TourSelector />}
        {panel === 'info' && <HelpHint />}
        {panel === 'share' && <Share />}
      </div>
    </dialog>
  )
}
