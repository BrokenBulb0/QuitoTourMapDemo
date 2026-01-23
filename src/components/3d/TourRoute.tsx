import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import type { TourRoute as TourRouteType } from '../../types';

interface TourRouteProps {
  tour: TourRouteType;
  isSelected: boolean;
  isOtherSelected: boolean;
}

export const TourRoute = ({ tour, isSelected, isOtherSelected }: TourRouteProps) => {
  const tubeRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const opacityRef = useRef({ value: 1 });
  const dashOffsetRef = useRef(0);

  // Create smooth curve from path points
  const curve = useMemo(() => {
    const points = tour.pathPoints.map((p: [number, number, number]) => new THREE.Vector3(p[0], p[1] + 0.05, p[2]));
    return new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  }, [tour.pathPoints]);

  // Create tube geometry for the route
  const tubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 64, 0.06, 8, false);
  }, [curve]);

  // Thinner tube for non-selected state
  const thinTubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 64, 0.04, 8, false);
  }, [curve]);

  // Glow tube (larger, transparent)
  const glowGeometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 32, 0.12, 8, false);
  }, [curve]);

  // Create dash pattern texture
  const dashTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 4;
    const ctx = canvas.getContext('2d')!;
    
    // Create dash pattern
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 48, 4);
    ctx.fillStyle = 'transparent';
    ctx.clearRect(48, 0, 16, 4);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.repeat.x = 20;
    return texture;
  }, []);

  // Animate dash offset
  useFrame((_, delta) => {
    if (isSelected && dashTexture) {
      dashOffsetRef.current -= delta * 0.5;
      dashTexture.offset.x = dashOffsetRef.current;
    }
  });

  // Handle selection animations
  useEffect(() => {
    if (isSelected) {
      gsap.to(opacityRef.current, { value: 1, duration: 0.5, ease: 'power2.out' });
    } else if (isOtherSelected) {
      gsap.to(opacityRef.current, { value: 0.15, duration: 0.5, ease: 'power2.out' });
    } else {
      gsap.to(opacityRef.current, { value: 0.7, duration: 0.5, ease: 'power2.out' });
    }
  }, [isSelected, isOtherSelected]);

  // Update material opacity
  useFrame(() => {
    if (tubeRef.current) {
      (tubeRef.current.material as THREE.MeshStandardMaterial).opacity = opacityRef.current.value;
    }
    if (glowRef.current) {
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = 
        isSelected ? 0.3 : opacityRef.current.value * 0.15;
    }
  });

  return (
    <group>
      {/* Main route tube */}
      <mesh 
        ref={tubeRef} 
        geometry={isSelected ? tubeGeometry : thinTubeGeometry}
      >
        <meshStandardMaterial
          color={tour.color}
          emissive={tour.color}
          emissiveIntensity={isSelected ? 0.4 : 0.15}
          transparent
          opacity={1}
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>

      {/* Glow effect */}
      <mesh ref={glowRef} geometry={glowGeometry}>
        <meshBasicMaterial
          color={tour.color}
          transparent
          opacity={0.2}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Animated flow particles when selected */}
      {isSelected && <RouteParticles curve={curve} color={tour.color} />}
      
      {/* Direction arrows along the route */}
      {isSelected && <RouteArrows curve={curve} color={tour.color} />}
    </group>
  );
};

// Animated particles flowing along the route
const RouteParticles = ({ curve, color }: { curve: THREE.CatmullRomCurve3; color: string }) => {
  const particlesRef = useRef<THREE.Group>(null);
  const progressRef = useRef<number[]>([0, 0.25, 0.5, 0.75]);

  useFrame((_, delta) => {
    if (particlesRef.current) {
      particlesRef.current.children.forEach((child, i) => {
        progressRef.current[i] = (progressRef.current[i] + delta * 0.15) % 1;
        const point = curve.getPoint(progressRef.current[i]);
        child.position.copy(point);
        child.position.y += 0.08;
      });
    }
  });

  return (
    <group ref={particlesRef}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
};

// Direction arrows along the route
const RouteArrows = ({ curve, color }: { curve: THREE.CatmullRomCurve3; color: string }) => {
  const arrows = useMemo(() => {
    const result: React.ReactNode[] = [];
    const numArrows = 5;
    
    for (let i = 1; i < numArrows; i++) {
      const t = i / numArrows;
      const point = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      
      // Calculate rotation to face direction of travel
      const angle = Math.atan2(tangent.x, tangent.z);
      
      result.push(
        <group 
          key={i} 
          position={[point.x, point.y + 0.15, point.z]}
          rotation={[0, angle, 0]}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.06, 0.12, 3]} />
            <meshStandardMaterial 
              color={color} 
              emissive={color}
              emissiveIntensity={0.3}
              transparent 
              opacity={0.8}
            />
          </mesh>
        </group>
      );
    }
    return result;
  }, [curve, color]);

  return <group>{arrows}</group>;
};
