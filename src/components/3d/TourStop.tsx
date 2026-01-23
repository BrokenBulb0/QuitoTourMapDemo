import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import type { TourStop as TourStopType } from '../../types';
import { useStore } from '../../store/useStore';

interface TourStopProps {
  stop: TourStopType;
  tourColor: string;
  isVisible: boolean;
  isSelected: boolean;
  onClick: () => void;
}

export const TourStop = ({ 
  stop, 
  tourColor, 
  isVisible, 
  isSelected,
  onClick 
}: TourStopProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const language = useStore((state) => state.language);

  // Gentle floating animation
  useFrame((state) => {
    if (groupRef.current && isVisible) {
      const baseY = stop.position[1];
      groupRef.current.position.y = baseY + Math.sin(state.clock.elapsedTime * 2 + stop.order) * 0.08;
      
      // Rotate glow
      if (glowRef.current) {
        glowRef.current.rotation.y = state.clock.elapsedTime * 0.5;
      }
    }
  });

  // Scale animation on hover
  useFrame(() => {
    if (groupRef.current) {
      const targetScale = hovered || isSelected ? 1.4 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    }
  });

  if (!isVisible) return null;

  const displayName = language === 'es' ? stop.nameEs : stop.name;

  return (
    <group
      ref={groupRef}
      position={[stop.position[0], stop.position[1], stop.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Ground shadow/glow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.25, 16]} />
        <meshBasicMaterial 
          color={tourColor} 
          transparent 
          opacity={isSelected ? 0.4 : 0.2} 
        />
      </mesh>

      {/* Pin stem with gradient effect */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.04, 0.35, 8]} />
        <meshStandardMaterial 
          color="#2C2C2C" 
          roughness={0.4} 
          metalness={0.6}
        />
      </mesh>

      {/* Main pin head - outer ring */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <torusGeometry args={[0.12, 0.035, 8, 24]} />
        <meshStandardMaterial
          color={tourColor}
          roughness={0.3}
          metalness={0.5}
        />
      </mesh>

      {/* Main pin head - inner sphere */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial
          color={tourColor}
          emissive={tourColor}
          emissiveIntensity={hovered || isSelected ? 0.6 : 0.25}
          roughness={0.25}
          metalness={0.4}
        />
      </mesh>

      {/* Inner highlight */}
      <mesh position={[0.03, 0.48, 0.03]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} />
      </mesh>

      {/* Order number badge */}
      <Html
        position={[0, 0.45, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            backgroundColor: 'white',
            color: tourColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            fontWeight: '700',
            boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
            border: `2px solid ${tourColor}`,
          }}
        >
          {stop.order}
        </div>
      </Html>

      {/* Hover/Selected label */}
      {(hovered || isSelected) && (
        <Html
          position={[0, 0.85, 0]}
          center
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            style={{
              backgroundColor: 'white',
              padding: '8px 16px',
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
              whiteSpace: 'nowrap',
              fontSize: '14px',
              fontWeight: '600',
              color: '#1a1a1a',
              borderBottom: `3px solid ${tourColor}`,
              transform: 'translateY(-5px)',
              animation: 'fadeInUp 0.2s ease-out',
            }}
          >
            {displayName}
            <div style={{
              fontSize: '11px',
              fontWeight: '400',
              color: '#666',
              marginTop: '2px',
            }}>
              {stop.duration} min
            </div>
          </div>
        </Html>
      )}

      {/* Animated rings when selected */}
      {isSelected && <PulseRings color={tourColor} />}
      
      {/* Floating particles when hovered */}
      {(hovered || isSelected) && <FloatingParticles color={tourColor} />}
    </group>
  );
};

// Animated pulse rings
const PulseRings = ({ color }: { color: string }) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    if (ring1Ref.current) {
      const scale1 = 1 + (Math.sin(t * 3) + 1) * 0.5;
      ring1Ref.current.scale.set(scale1, scale1, 1);
      (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity = 
        0.6 - (Math.sin(t * 3) + 1) * 0.25;
    }
    
    if (ring2Ref.current) {
      const scale2 = 1 + (Math.sin(t * 3 + Math.PI) + 1) * 0.5;
      ring2Ref.current.scale.set(scale2, scale2, 1);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity = 
        0.6 - (Math.sin(t * 3 + Math.PI) + 1) * 0.25;
    }
  });

  return (
    <group position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={ring1Ref}>
        <ringGeometry args={[0.2, 0.25, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2Ref}>
        <ringGeometry args={[0.3, 0.35, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// Floating particles effect
const FloatingParticles = ({ color }: { color: string }) => {
  const particlesRef = useRef<THREE.Group>(null);
  
  const particles = useMemo(() => {
    return [...Array(6)].map((_, i) => ({
      angle: (i / 6) * Math.PI * 2,
      speed: 0.8 + Math.random() * 0.4,
      radius: 0.15 + Math.random() * 0.1,
      yOffset: Math.random() * 0.3,
    }));
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.children.forEach((child, i) => {
        const p = particles[i];
        const t = state.clock.elapsedTime * p.speed + p.angle;
        child.position.x = Math.cos(t) * p.radius;
        child.position.z = Math.sin(t) * p.radius;
        child.position.y = 0.4 + Math.sin(t * 2) * 0.15 + p.yOffset;
      });
    }
  });

  return (
    <group ref={particlesRef}>
      {particles.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.02, 6, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
};
