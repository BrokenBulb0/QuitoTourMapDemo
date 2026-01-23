// Core domain types for the Quito Tour Map

export interface TourStop {
  id: string;
  name: string;
  nameEs: string;
  position: [number, number, number];
  description: string;
  descriptionEs: string;
  image: string;
  duration: number; // minutes
  emotionalTag: 'must-see' | 'historic' | 'iconic' | 'panoramic' | 'cultural';
  order: number;
}

export interface TourRoute {
  id: string;
  name: string;
  nameEs: string;
  color: string;
  duration: number; // total minutes
  experienceType: 'culture' | 'history' | 'views' | 'complete';
  description: string;
  descriptionEs: string;
  price: number;
  stops: TourStop[];
  pathPoints: [number, number, number][];
}

export type AppState = 'landing' | 'selecting' | 'viewing-tour' | 'viewing-stop';

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface UIState {
  appState: AppState;
  selectedTourId: string | null;
  selectedStopId: string | null;
  isIntroComplete: boolean;
  isMobile: boolean;
  language: 'en' | 'es';
}
