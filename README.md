# Quito 3D

[Explorar el mapa](https://brokenbulb0.github.io/QuitoTourMapDemo/)

Atlas de 24 sitios de Quito exportados desde Blender a Three.js. Arrastra para girar, usa la rueda para acercarte y el botón derecho para desplazar la cámara. Pulsa / para buscar. En la vista de calle usa WASD y arrastra para mirar. Las rutas animadas son simulaciones y la vista de calle no detecta colisiones. El visor usa WebGL 2 y ofrece imágenes en equipos sin aceleración gráfica.

## Compilación

Con Node 24 y tar instalado, ejecuta npm ci, npm test y npm run build. Sirve dist por HTTP. GitHub Actions publica ese directorio en Pages al actualizar main.

Los fragmentos numerados de assets forman un único archivo tar.gz. La compilación los une y extrae 212 GLB con compresión Draco, el relieve, trayectorias, miniaturas y librerías locales. Para extraer manualmente usa `cat assets/quito.tgz.* | tar xzf -` en una carpeta de trabajo. Los modelos h son de detalle alto, l son vistas lejanas y t son zonas urbanas. Las posiciones están en metros, con Y hacia arriba. Los archivos de Blender originales se mantienen fuera de la publicación.

Datos cartográficos © [OpenStreetMap y colaboradores](https://www.openstreetmap.org/copyright) bajo ODbL. Relieve [Mapzen Terrain](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Alturas estimadas y monumentos interpretativos.

## Barrios

Pulsa Vista general y elige una zona. Haz doble clic sobre el terreno para acercarte o usa la vista de calle para caminar por el sector. En Capas puedes desactivar las fachadas, los peatones y los vehículos añadidos en los barrios. Movimiento pausa también las animaciones originales.

Los fragmentos blocks.tgz contienen las huellas, cotas y ejes viales derivados de la maqueta, distribuidos en 160 sectores. Las fachadas y los tejados se generan en el navegador al acercarse. Su diseño es interpretativo. Los sentidos, las aceras y las frecuencias de paso se estiman a partir de la vía. Los recorridos locales se repiten y pueden intersectarse. No representan tráfico en vivo.
