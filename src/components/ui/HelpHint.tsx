import { photos } from '../../data/photos'
import { useStore } from '../../store/useStore'

export function HelpHint() {
  const en = useStore((s) => s.language) === 'en'
  return (
    <div className="guide">
      <p>
        {en
          ? 'Choose a tour to see its four stops. Play the route or select a numbered pin for a close-up and directions.'
          : 'Elige un recorrido para ver las cuatro paradas. Inicia la ruta o toca un número para ver el lugar de cerca y abrir las indicaciones.'}
      </p>
      <p>
        {en
          ? 'Drag to move. Pinch or scroll to zoom. Twist with two fingers or hold Shift while dragging to rotate. With the map focused, use the arrow keys, +, − and Home.'
          : 'Arrastra para mover el mapa. Pellizca o usa la rueda para acercar y alejar. Gira con dos dedos o con Mayús y el ratón. Con el mapa enfocado, usa las flechas, +, − e Inicio.'}
      </p>
      <h3>{en ? 'About this map' : 'Sobre este mapa'}</h3>
      <p>
        {en
          ? 'These illustrated itineraries use different scales. Routes, fares and times are examples. For current visitor information, see '
          : 'El mapa ilustra cada recorrido a una escala diferente. Las rutas, tarifas y tiempos son ejemplos. Consulta la información turística actual en '}
        <a href="https://visitquito.ec/" target="_blank" rel="noreferrer">
          Visit Quito
        </a>
        .
      </p>
      <details>
        <summary>{en ? 'Photo credits' : 'Créditos de fotografía'}</summary>
        <p>
          {en
            ? 'Wikimedia Commons photographs are displayed with responsive crops. Each retains the license linked below.'
            : 'Las fotos de Wikimedia Commons se ajustan al espacio disponible. Cada una conserva la licencia indicada.'}
        </p>
        <ul>
          {photos.map((p) => (
            <li key={p.id}>
              <a href={p.src} rel="noreferrer" target="_blank">
                {p.title}
              </a>{' '}
              · {p.author} ·{' '}
              <a href={p.licUrl} target="_blank" rel="noreferrer">
                {p.license}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
