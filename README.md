# Quito Tour Map

[Explore Quito in 3D](https://brokenbulb0.github.io/QuitoTourMapDemo/) · [Centro Histórico en español](https://brokenbulb0.github.io/QuitoTourMapDemo/?tour=historic&lang=es) · [Visit the equator](https://brokenbulb0.github.io/QuitoTourMapDemo/?tour=mitad-mundo&lang=en&stop=mm-3)

Explore three illustrated itineraries through Quito. Each one has four stops with bilingual descriptions, photos, a 3D scene, and a link to the actual place in Google Maps. Times and fares are examples. The model uses a different scale for each tour.

## Using the map

- Select a numbered pin or a stop in the itinerary. On a phone, **View stops** expands the list.
- Select **360°** for a rotating landmark view, or switch between daylight and evening with the moon and sun controls.
- Drag to pan. Scroll or pinch to zoom. Rotate with two fingers, the rotate control, or Shift and drag. With keyboard focus on the map, use the arrow keys, +, − and Home.
- **Play tour** follows the route with a sightseeing bus. Pause and resume whenever you want.
- **Share** copies a direct link that restores the tour, stop and language. The links above are examples.

## How it works

React, TypeScript, Zustand, Three.js and React Three Fiber share one itinerary model. The route uses rounded corners and distance-based sampling. A common camera projection keeps the interactive HTML pins aligned with the scene. Repeated architecture and vegetation use instanced geometry. The 3D scene loads separately and renders on demand. Devices without WebGL 2 get a projected street plan with the same itinerary and controls.

The main points of interest are in [landmarks.ts](src/components/3d/landmarks.ts). [CityMap.tsx](src/components/3d/CityMap.tsx) builds the surroundings using a fixed seed. [mapMath.ts](src/mapMath.ts) controls the projected stop positions, camera pivots and route interpolation. [tours.ts](src/data/tours.ts) contains the itinerary content.

## Development

Use Node 24.

```sh
npm ci --ignore-scripts
npm run dev
```

```sh
npm run lint
npm test
npm run build:pages
npm run preview -- --base=/QuitoTourMapDemo/
```

[GitHub Actions](.github/workflows/pages.yml) checks pull requests and updates to main. After a successful main build, the deployment job publishes the newly built `dist/` directory. The production base path is `/QuitoTourMapDemo/`. Use `npm run build` for a root deployment.

## Credits

The map guide includes the [photograph authors, source links and licenses](src/data/photos.ts). The local thumbnails come from Wikimedia Commons and adapt to their containers with CSS. [Inter license](public/fonts/inter-OFL.txt). The [Quito tourism guide](https://visitquito.ec/) has further visitor information.
