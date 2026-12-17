import type { Copy, Point, RouteId, TourRoute, TourStop } from '../types/index.ts'

const text = (en: string, es: string): Copy => ({ en, es })
const photo = (slug: string) => `./photos/${slug}.jpg`
function stop(
  id: string,
  position: Point,
  duration: number,
  place: string,
  name: Copy,
  description: Copy,
): TourStop {
  return { id, position, duration, place, name, description, image: photo(id) }
}

// Different routes have their own scale. Coordinates describe the illustrated
// scene only. Directions use the real destination name, never these points.
export const tours: TourRoute[] = [
  {
    id: 'full-city',
    title: text('Full City Tour', 'Quito completo'),
    color: '#ed5225',
    duration: 180,
    price: 25,
    cover: photo('quito'),
    description: text(
      'From the cafés of La Mariscal to a hilltop view of the old town.',
      'De los cafés de La Mariscal a una vista del Centro Histórico desde las alturas.',
    ),
    stops: [
      stop(
        'fc-1',
        [4, -6],
        15,
        'Plaza Foch, La Mariscal',
        text('La Mariscal', 'La Mariscal'),
        text(
          'Start at Plaza Foch. Look for the small houses with tiled roofs among the cafés, then follow the neighborhood south toward El Ejido.',
          'Empieza en la Plaza Foch. Entre los cafés verás casas con techos de teja. Sigue hacia el sur del barrio en dirección a El Ejido.',
        ),
      ),
      stop(
        'fc-2',
        [0, -2],
        10,
        'Parque El Ejido',
        text('Parque El Ejido', 'Parque El Ejido'),
        text(
          'Walk under the trees to the stone arch of La Circasiana. On weekends, look for the paintings and crafts displayed along the park paths.',
          'Camina bajo los árboles hasta el arco de piedra de La Circasiana. Los fines de semana busca las pinturas y artesanías a lo largo de los senderos.',
        ),
      ),
      stop(
        'fc-3',
        [-4, 2],
        30,
        'Basílica del Voto Nacional',
        text('Historic Center', 'Centro Histórico'),
        text(
          'Begin at the twin towers of the Basílica del Voto Nacional. From here the streets slope toward the plazas, churches and courtyards of the old town.',
          'Empieza en las torres gemelas de la Basílica del Voto Nacional. Desde aquí las calles bajan hacia las plazas, iglesias y patios del casco antiguo.',
        ),
      ),
      stop(
        'fc-4',
        [0, 6.7],
        25,
        'Virgen de El Panecillo',
        text('El Panecillo', 'El Panecillo'),
        text(
          'Look for the wings of the Virgin of Quito above the hill. From the viewpoint, trace the line of red roofs back toward the basilica.',
          'Busca las alas de la Virgen de Quito sobre la colina. Desde el mirador, sigue con la mirada los tejados rojos hasta la Basílica.',
        ),
      ),
    ],
    via: [
      [
        [4, -4],
        [0, -4],
      ],
      [
        [0, 0],
        [-4, 0],
      ],
      [
        [-4, 4],
        [-0.65, 4],
        [0, 4.65],
      ],
    ],
  },
  {
    id: 'historic',
    title: text('Historic Center', 'Centro Histórico'),
    color: '#7646bd',
    duration: 120,
    price: 18,
    cover: photo('hc-3'),
    description: text(
      'A closer look at Quito’s plazas, carved stone churches and the balconies of La Ronda.',
      'Recorre las plazas de Quito, las iglesias de piedra tallada y los balcones de La Ronda.',
    ),
    stops: [
      stop(
        'hc-1',
        [4, -6],
        20,
        'Plaza de la Independencia',
        text('Plaza Grande', 'Plaza Grande'),
        text(
          'Stand beside the independence monument and turn slowly. The Cathedral and Carondelet Palace face the same square, also called Plaza de la Independencia.',
          'Desde el monumento a la Independencia, mira a tu alrededor. La Catedral y el Palacio de Carondelet comparten esta plaza, también conocida como Plaza de la Independencia.',
        ),
      ),
      stop(
        'hc-2',
        [0, -2],
        25,
        'Iglesia de la Compañía de Jesús',
        text('La Compañía', 'La Compañía'),
        text(
          'Pause on García Moreno to see the spiral columns on the stone façade. Inside, gold leaf follows the arches over the central nave.',
          'Detente en la calle García Moreno para ver las columnas en espiral de la fachada de piedra. En el interior, el pan de oro recorre los arcos de la nave central.',
        ),
      ),
      stop(
        'hc-3',
        [-4, 2],
        20,
        'Plaza de San Francisco',
        text('San Francisco Plaza', 'Plaza San Francisco'),
        text(
          'Cross the open stone plaza for a view of the twin bell towers. The broad steps lead up to the church and convent of San Francisco.',
          'Cruza la plaza de piedra para ver los dos campanarios. La escalinata conduce a la iglesia y al convento de San Francisco.',
        ),
      ),
      stop(
        'hc-4',
        [2, 6],
        25,
        'Calle La Ronda',
        text('La Ronda', 'La Ronda'),
        text(
          'Follow the narrow curve of Calle Morales, known as La Ronda. Look up at the wooden balconies, then down the passages to the craft workshops.',
          'Sigue la curva de la calle Morales, conocida como La Ronda. Fíjate en los balcones de madera y asómate a los pasajes de los talleres artesanales.',
        ),
      ),
    ],
    via: [
      [
        [2, -6],
        [2, -2],
      ],
      [
        [-2, -2],
        [-2, 2],
      ],
      [
        [-4, 4],
        [2, 4],
      ],
    ],
  },
  {
    id: 'mitad-mundo',
    title: text('Middle of the World', 'Mitad del Mundo'),
    color: '#047e72',
    duration: 150,
    price: 22,
    cover: photo('mm-3'),
    description: text(
      'Travel north from La Carolina to the Pululahua crater and the monuments of the equator.',
      'Desde La Carolina, viaja hacia el norte hasta el cráter del Pululahua y los monumentos de la línea ecuatorial.',
    ),
    stops: [
      stop(
        'mm-1',
        [-2, 6],
        10,
        'Parque La Carolina',
        text('Northern Quito', 'Norte de Quito'),
        text(
          'Start at Parque La Carolina. The tall buildings on the edge of the park mark the change from the city center to northern Quito.',
          'Empieza en el parque La Carolina. Las torres que rodean el parque marcan el cambio del centro de la ciudad al norte de Quito.',
        ),
      ),
      stop(
        'mm-2',
        [-4, -6],
        20,
        'Mirador de Ventanillas, Pululahua',
        text('Pululahua Viewpoint', 'Mirador del Pululahua'),
        text(
          'At the Ventanillas overlook, look into the volcanic caldera. When the clouds lift, fields appear in a patchwork across the floor of the crater.',
          'Desde el mirador de Ventanillas, observa la caldera volcánica. Cuando se despeja la neblina aparecen parcelas de cultivo en el fondo del cráter.',
        ),
      ),
      stop(
        'mm-3',
        [2, 0],
        45,
        'Ciudad Mitad del Mundo',
        text('Equator Monument', 'Mitad del Mundo'),
        text(
          'A metal globe tops the stone monument. Follow the painted line across the plaza and look for the museums around the site.',
          'Un globo metálico corona el monumento de piedra. Sigue la línea pintada que cruza la plaza y busca los museos que la rodean.',
        ),
      ),
      stop(
        'mm-4',
        [4, -4],
        30,
        'Museo de Sitio Intiñan',
        text('Intiñan Museum', 'Museo Intiñan'),
        text(
          'Explore open-air displays about Ecuador’s cultures and the equator. Look for the solar instruments and traditional dwellings along the path.',
          'Recorre las exhibiciones al aire libre sobre las culturas del Ecuador y la línea ecuatorial. Busca los instrumentos solares y las viviendas tradicionales en el sendero.',
        ),
      ),
    ],
    via: [
      [
        [-2, 4],
        [-5.5, 4],
        [-6, 3.4],
        [-6, 0],
        [-4, 0],
      ],
      [
        [-1, -6],
        [0, -5],
        [0, 0],
      ],
      [[4, 0]],
    ],
  },
]
export const defaultTour = tours[0]
export const getTourById = (id: string | null) => tours.find((tour) => tour.id === id) ?? defaultTour
export function tourLink(tour: RouteId, stop: string | null, language: 'en' | 'es') {
  const params = new URLSearchParams({ tour, lang: language })
  if (stop) params.set('stop', stop)
  return '?' + params.toString()
}
export function readLink(search: string) {
  const params = new URLSearchParams(search)
  const tour = getTourById(params.get('tour'))
  const stop = tour.stops.find((item) => item.id === params.get('stop')) ?? null
  const language = params.get('lang') === 'es' ? 'es' : 'en'
  return { tour, stop, language } as const
}
