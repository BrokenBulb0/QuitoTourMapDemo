import { useRef, useCallback } from 'react';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { useStore } from '../store/useStore';
import type { TourRoute, TourStop } from '../types';

export const useCamera = () => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const setCameraState = useStore((state) => state.setCameraState);

  const animateTo = useCallback((
    position: [number, number, number],
    target: [number, number, number],
    duration: number = 1.5
  ) => {
    const targetVec = new THREE.Vector3(...target);
    
    gsap.to(camera.position, {
      x: position[0],
      y: position[1],
      z: position[2],
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        camera.lookAt(targetVec);
      },
      onComplete: () => {
        setCameraState({ position, target });
      }
    });
  }, [camera, setCameraState]);

  const introAnimation = useCallback((onComplete: () => void) => {
    // Start from far away, sweep in
    camera.position.set(15, 35, 25);
    const targetVec = new THREE.Vector3(0, 0, 0);
    camera.lookAt(targetVec);

    gsap.to(camera.position, {
      x: 0,
      y: 20,
      z: 18,
      duration: 3.5,
      ease: 'power2.out',
      onUpdate: () => {
        camera.lookAt(targetVec);
      },
      onComplete: () => {
        setCameraState({ 
          position: [0, 20, 18], 
          target: [0, 0, 0] 
        });
        onComplete();
      }
    });
  }, [camera, setCameraState]);

  const focusOnTour = useCallback((tour: TourRoute) => {
    // Calculate center of tour path
    const center = tour.pathPoints.reduce(
      (acc, point) => [acc[0] + point[0], acc[1] + point[1], acc[2] + point[2]],
      [0, 0, 0]
    ).map(v => v / tour.pathPoints.length) as [number, number, number];

    // Calculate appropriate distance based on tour spread
    const spread = Math.max(
      ...tour.pathPoints.map(p => 
        Math.sqrt(Math.pow(p[0] - center[0], 2) + Math.pow(p[2] - center[2], 2))
      )
    );
    
    const distance = Math.max(spread * 2.5, 12);
    const height = Math.max(spread * 1.8, 10);

    animateTo(
      [center[0], height, center[2] + distance * 0.6],
      center,
      1.8
    );
  }, [animateTo]);

  const focusOnStop = useCallback((stop: TourStop) => {
    const [x, y, z] = stop.position;
    animateTo(
      [x + 3, y + 5, z + 4],
      [x, y, z],
      1.2
    );
  }, [animateTo]);

  const resetView = useCallback(() => {
    animateTo([0, 20, 18], [0, 0, 0], 1.5);
  }, [animateTo]);

  return {
    controlsRef,
    animateTo,
    introAnimation,
    focusOnTour,
    focusOnStop,
    resetView,
  };
};
