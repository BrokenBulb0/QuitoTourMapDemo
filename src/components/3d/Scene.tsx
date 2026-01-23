import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, AdaptiveDpr, AdaptiveEvents, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { CityMap } from './CityMap';
import { TourRoute } from './TourRoute';
import { TourStop } from './TourStop';
import { tours } from '../../data/tours';
import { useStore } from '../../store/useStore';
import { useCamera } from '../../hooks/useCamera';
import { useMobile } from '../../hooks/useMobile';
import { getTourById, getStopById } from '../../data/tours';

const SceneContent = () => {
  const { 
    appState, 
    selectedTourId, 
    selectedStopId,
    isIntroComplete,
    selectStop,
    completeIntro 
  } = useStore();
  
  const { introAnimation, focusOnTour, focusOnStop, resetView } = useCamera();
  const { isMobile } = useMobile();

  useEffect(() => {
    if (!isIntroComplete && appState === 'landing') {
      const timer = setTimeout(() => {
        introAnimation(completeIntro);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isIntroComplete, appState, introAnimation, completeIntro]);

  useEffect(() => {
    if (selectedTourId) {
      const tour = getTourById(selectedTourId);
      if (tour) focusOnTour(tour);
    } else if (appState === 'selecting') {
      resetView();
    }
  }, [selectedTourId, appState, focusOnTour, resetView]);

  useEffect(() => {
    if (selectedTourId && selectedStopId) {
      const stop = getStopById(selectedTourId, selectedStopId);
      if (stop) focusOnStop(stop);
    }
  }, [selectedStopId, selectedTourId, focusOnStop]);

  const handleStopClick = (tourId: string, stopId: string) => {
    if (selectedTourId === tourId) {
      selectStop(selectedStopId === stopId ? null : stopId);
    }
  };

  return (
    <>
      {/* Enhanced Lighting */}
      <ambientLight intensity={0.5} color="#E8F4FF" />
      
      {/* Main sun light */}
      <directionalLight
        position={[15, 20, 10]}
        intensity={1.2}
        color="#FFF8E7"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={60}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.0001}
      />
      
      {/* Fill light from opposite side */}
      <directionalLight 
        position={[-10, 15, -10]} 
        intensity={0.4} 
        color="#B4D4FF"
      />
      
      {/* Rim light for depth */}
      <directionalLight 
        position={[0, 5, -20]} 
        intensity={0.3} 
        color="#FFE4B5"
      />

      {/* Hemisphere light for natural sky/ground bounce */}
      <hemisphereLight 
        args={['#87CEEB', '#4A7C59', 0.4]} 
      />

      {/* Sky */}
      <Sky 
        distance={450000}
        sunPosition={[100, 50, 100]}
        inclination={0.6}
        azimuth={0.25}
        rayleigh={0.5}
      />

      {/* Fog for depth */}
      <fog attach="fog" args={['#C5E3F6', 25, 60]} />

      {/* City map base */}
      <CityMap />

      {/* Tour routes */}
      {tours.map((tour) => (
        <TourRoute
          key={tour.id}
          tour={tour}
          isSelected={selectedTourId === tour.id}
          isOtherSelected={selectedTourId !== null && selectedTourId !== tour.id}
        />
      ))}

      {/* Tour stops */}
      {tours.map((tour) =>
        tour.stops.map((stop) => (
          <TourStop
            key={stop.id}
            stop={stop}
            tourColor={tour.color}
            isVisible={!selectedTourId || selectedTourId === tour.id}
            isSelected={selectedStopId === stop.id}
            onClick={() => handleStopClick(tour.id, stop.id)}
          />
        ))
      )}

      {/* Camera controls */}
      <OrbitControls
        enablePan={!isMobile}
        enableZoom={true}
        enableRotate={true}
        minDistance={6}
        maxDistance={45}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 8}
        dampingFactor={0.08}
        rotateSpeed={0.6}
        zoomSpeed={0.9}
        enableDamping={true}
        touches={{
          ONE: 1,
          TWO: 2,
        }}
      />
    </>
  );
};

// Enhanced loading fallback
const Loader = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial 
          color="#4A7C59" 
          wireframe 
          emissive="#4A7C59"
          emissiveIntensity={0.3}
        />
      </mesh>
      <ambientLight intensity={0.5} />
    </group>
  );
};

export const Scene = () => {
  const { isMobile } = useMobile();

  return (
    <Canvas
      shadows
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{
        position: [15, 35, 25],
        fov: 42,
        near: 0.1,
        far: 150,
      }}
      gl={{
        antialias: !isMobile,
        powerPreference: 'high-performance',
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
      }}
    >
      {/* Performance optimizations */}
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      
      <Suspense fallback={<Loader />}>
        <SceneContent />
      </Suspense>
    </Canvas>
  );
};
