export type Language = 'en' | 'es'
export type RouteId = 'full-city' | 'historic' | 'mitad-mundo'
export type Point = [number, number]
export type Copy = Record<Language, string>
export interface TourStop {
  id: string
  name: Copy
  description: Copy
  place: string
  duration: number
  position: Point
  image: string
}
export interface TourRoute {
  id: RouteId
  title: Copy
  description: Copy
  color: string
  duration: number
  price: number
  cover: string
  stops: TourStop[]
  // Intermediate corners for each road segment, in illustration coordinates.
  via: Point[][]
}
export type View = { x: number; y: number; z: number; zoom: number; angle: number; pitch: number }
