import { create } from 'zustand';
import type { UIState, CameraState } from '../types';

interface StoreState extends UIState {
  camera: CameraState;
  setAppState: (state: UIState['appState']) => void;
  selectTour: (tourId: string | null) => void;
  selectStop: (stopId: string | null) => void;
  completeIntro: () => void;
  setLanguage: (lang: 'en' | 'es') => void;
  setCameraState: (camera: Partial<CameraState>) => void;
  reset: () => void;
}

const initialCamera: CameraState = {
  position: [0, 25, 20],
  target: [0, 0, 0],
  fov: 45,
};

const initialState: UIState & { camera: CameraState } = {
  appState: 'landing',
  selectedTourId: null,
  selectedStopId: null,
  isIntroComplete: false,
  isMobile: typeof window !== 'undefined' && window.innerWidth < 768,
  language: 'en',
  camera: initialCamera,
};

export const useStore = create<StoreState>((set) => ({
  ...initialState,
  
  setAppState: (appState) => set({ appState }),
  
  selectTour: (tourId) => set({ 
    selectedTourId: tourId, 
    selectedStopId: null,
    appState: tourId ? 'viewing-tour' : 'selecting' 
  }),
  
  selectStop: (stopId) => set({ 
    selectedStopId: stopId,
    appState: stopId ? 'viewing-stop' : 'viewing-tour'
  }),
  
  completeIntro: () => set({ isIntroComplete: true, appState: 'selecting' }),
  
  setLanguage: (language) => set({ language }),
  
  setCameraState: (camera) => set((state) => ({ 
    camera: { ...state.camera, ...camera } 
  })),
  
  reset: () => set(initialState),
}));
