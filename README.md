# Quito 3D

[Explorar el mapa](https://brokenbulb0.github.io/QuitoTourMapDemo/)

Atlas de 24 sitios de Quito exportados desde Blender a Three.js. Arrastra para girar, usa la rueda para acercarte y el botón derecho para desplazar la cámara. Pulsa / para buscar. En la vista de calle usa WASD y arrastra para mirar. Mantén Mayús para acelerar y pulsa Esc para salir. Las rutas animadas son simulaciones. Las colisiones a pie se aproximan con las plantas de los edificios y no incluyen el tráfico ni el mobiliario. El visor usa WebGL 2. Si el dispositivo carece de aceleración gráfica, recurre a un renderizador 3D por software con menor resolución y velocidad.

## Compilación

Con Node 24 y tar instalado, ejecuta npm ci, npm test y npm run build. Sirve dist por HTTP. GitHub Actions publica ese directorio en Pages al actualizar main.

Los fragmentos numerados de assets forman un único archivo tar.gz. La compilación los une y extrae 212 GLB con compresión Draco, el relieve, trayectorias, miniaturas y librerías locales. Para extraer manualmente usa `cat assets/quito.tgz.* | tar xzf -` en una carpeta de trabajo. Los modelos h son de detalle alto, l son vistas lejanas y t son zonas urbanas. Las posiciones están en metros, con Y hacia arriba. Los archivos de Blender originales se mantienen fuera de la publicación.

Datos cartográficos © [OpenStreetMap y colaboradores](https://www.openstreetmap.org/copyright) bajo ODbL. Relieve [Mapzen Terrain](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Alturas estimadas y monumentos interpretativos.

## Barrios

Pulsa Vista general y elige una zona. Haz doble clic sobre el terreno para acercarte o usa la vista de calle para caminar por el sector. En Capas puedes desactivar las fachadas, los peatones y los vehículos añadidos en los barrios. Movimiento pausa también las animaciones originales.

Los fragmentos blocks.tgz contienen las huellas, cotas y ejes viales derivados de la maqueta, distribuidos en 160 sectores. Las fachadas y los tejados se generan en el navegador al acercarse. Su diseño es interpretativo. Los sentidos, las aceras y las frecuencias de paso se estiman a partir de la vía. Los recorridos locales se repiten y pueden intersectarse. No representan tráfico en vivo.

## Exploración y capas

El menú Rutas reparte los 24 destinos en cuatro recorridos de seis paradas. El botón con el ojo oculta la interfaz. Escape la recupera. El modo de movimiento reducido del sistema elimina los vuelos de cámara.

La capa Manzanas recreadas completa huecos con geometría de ambientación. Son construcciones ficticias generadas a lo largo de las vías, separadas de las 157.054 huellas cartográficas. Los patios, árboles, farolas, pasos de peatones, bancas y jardines son interpretativos. La app no es apta para navegación vial o consultas catastrales.

urban.gz contiene 171 listas con la longitud en bytes seguida de registros de ocho bytes por parcela. Cada registro codifica la posición X/Z local en decímetros, el ángulo en cuarentavos de radián, el ancho, el fondo y los pisos. cover.gz contiene una cuadrícula de cobertura de 1800 por 3800 celdas de 10 metros para las vistas lejanas. Ambas capas se derivaron de las mismas fuentes de la maqueta.

## Materiales

Durante la compilación, surfaces.js genera catorce texturas procedurales con semilla fija. El visor aplica los materiales sobre las mallas exportadas y ajusta el detalle según la distancia. La piedra, los vitrales, el follaje y los acabados de los vehículos son interpretaciones artísticas.

## Arbolado

[Arboles-Quito.blend](models/Arboles-Quito.blend) contiene tres árboles editables a escala métrica, con texturas empaquetadas. Usa la vista renderizada para ver el recorte de hojas. Los modelos se inspiran en alisos, eucaliptos y jacarandás. Sus ubicaciones en el visor son ilustrativas.

![Render de las tres copas](models/arbolado.png)

Para regenerar los modelos y las mallas comprimidas desde la raíz del repositorio, ejecuta `node build.js`, `blender -b -t 2 -P models/trees.py` y después `node build.js`. El generador sustituye el archivo de Blender y las tres exportaciones. Guarda las ediciones manuales en otra copia. El visor limita la cantidad de ejemplares detallados y usa geometría simplificada a distancia.

## Veredas

Las veredas se reconstruyen a partir del eje y del ancho aproximado de cada vía cercana de 4 a 19 m. La franja peatonal, el mobiliario y los bordillos siguen la pendiente. Los rebajes y baldosas de advertencia se infieren en nodos compartidos con al menos tres ramales. Las dimensiones, los cruces, las rejillas y las tapas son ilustrativos. La maqueta no certifica itinerarios accesibles.
