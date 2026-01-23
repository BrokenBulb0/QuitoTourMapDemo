import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Enhanced stylized terrain representing Quito's valley
export const CityMap = () => {
  // Create stylized terrain geometry with more detail
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(40, 40, 60, 60);
    const positions = geo.attributes.position.array as Float32Array;

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      
      // Valley effect
      const distFromCenter = Math.sqrt(x * x + y * y);
      const valleyDepth = Math.min(distFromCenter * 0.06, 1.2);
      
      // Perlin-like noise for natural terrain
      const noise = 
        Math.sin(x * 0.3) * Math.cos(y * 0.3) * 0.4 +
        Math.sin(x * 0.7 + 1) * Math.cos(y * 0.5) * 0.2;
      
      // El Panecillo hill
      const panecilloDist = Math.sqrt(Math.pow(x + 3, 2) + Math.pow(y + 3, 2));
      const panecilloHeight = Math.max(0, 2 - panecilloDist * 0.6) * Math.pow(Math.max(0, 1 - panecilloDist / 3), 0.5);
      
      // Pichincha volcano slopes (west side)
      const pichinchaHeight = x < -8 ? Math.pow(Math.abs(x + 8) * 0.15, 1.5) : 0;
      
      // Northern highlands
      const northHeight = y > 5 ? Math.pow((y - 5) * 0.12, 1.3) : 0;

      positions[i + 2] = valleyDepth + noise + panecilloHeight + pichinchaHeight + northHeight;
    }

    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group>
      {/* Base terrain with gradient */}
      <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#3D6B4F" flatShading roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Water features - rivers/lakes */}
      <mesh position={[8, 0.05, -2]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[3, 0.4]} />
        <meshStandardMaterial color="#5B9BD5" transparent opacity={0.8} roughness={0.2} metalness={0.3} />
      </mesh>

      {/* City districts */}
      <HistoricCenter />
      <ModernCity />
      <MitadDelMundo />
      
      {/* Landmarks */}
      <ElPanecillo />
      <Basilica />
      <PlazaGrande />
      <MitadMonument />
      
      {/* Nature */}
      <ForestAreas />
      <Parks />
      
      {/* Roads */}
      <Roads />
      
      {/* Clouds for atmosphere */}
      <Clouds />
    </group>
  );
};

// Historic Center - Colonial architecture
const HistoricCenter = () => {
  const buildings = useMemo(() => {
    const result: React.ReactNode[] = [];
    const colors = ['#D4A574', '#C9956C', '#E8D4B8', '#B8956E', '#DEC9A8'];
    
    // Dense colonial buildings
    for (let i = 0; i < 45; i++) {
      const x = -1.5 + (Math.random() - 0.5) * 4;
      const z = -1 + (Math.random() - 0.5) * 3.5;
      const height = 0.25 + Math.random() * 0.4;
      const width = 0.2 + Math.random() * 0.25;
      const depth = 0.2 + Math.random() * 0.25;
      const color = colors[Math.floor(Math.random() * colors.length)];

      result.push(
        <group key={`hc-${i}`} position={[x, height / 2, z]}>
          {/* Main building */}
          <mesh castShadow>
            <boxGeometry args={[width, height, depth]} />
            <meshStandardMaterial color={color} flatShading roughness={0.85} />
          </mesh>
          {/* Terracotta roof */}
          {Math.random() > 0.3 && (
            <mesh position={[0, height / 2 + 0.05, 0]} castShadow>
              <boxGeometry args={[width + 0.05, 0.08, depth + 0.05]} />
              <meshStandardMaterial color="#8B4513" flatShading roughness={0.9} />
            </mesh>
          )}
        </group>
      );
    }
    return result;
  }, []);

  return <group>{buildings}</group>;
};

// Modern city - Northern Quito
const ModernCity = () => {
  const buildings = useMemo(() => {
    const result: React.ReactNode[] = [];
    const glassColors = ['#E8E8E8', '#D0D8E0', '#C8D4DC', '#B8C8D4', '#A8B8C8'];
    
    for (let i = 0; i < 35; i++) {
      const x = 2 + (Math.random() - 0.5) * 5;
      const z = 2.5 + (Math.random() - 0.5) * 4;
      const height = 0.4 + Math.random() * 1.2;
      const width = 0.15 + Math.random() * 0.3;
      const depth = 0.15 + Math.random() * 0.3;
      const color = glassColors[Math.floor(Math.random() * glassColors.length)];

      result.push(
        <group key={`mc-${i}`} position={[x, height / 2, z]}>
          <mesh castShadow>
            <boxGeometry args={[width, height, depth]} />
            <meshStandardMaterial 
              color={color} 
              flatShading 
              roughness={0.3} 
              metalness={0.4}
            />
          </mesh>
          {/* Window lines */}
          {height > 0.6 && (
            <mesh position={[width / 2 + 0.001, 0, 0]}>
              <planeGeometry args={[0.01, height * 0.8]} />
              <meshBasicMaterial color="#87CEEB" transparent opacity={0.6} />
            </mesh>
          )}
        </group>
      );
    }
    return result;
  }, []);

  return <group>{buildings}</group>;
};

// Mitad del Mundo area
const MitadDelMundo = () => {
  const buildings = useMemo(() => {
    const result: React.ReactNode[] = [];
    
    for (let i = 0; i < 15; i++) {
      const x = 6 + (Math.random() - 0.5) * 2;
      const z = 7 + (Math.random() - 0.5) * 2;
      const height = 0.15 + Math.random() * 0.25;
      
      result.push(
        <mesh key={`mm-${i}`} position={[x, height / 2, z]} castShadow>
          <boxGeometry args={[0.2, height, 0.2]} />
          <meshStandardMaterial color="#E8D4B8" flatShading roughness={0.8} />
        </mesh>
      );
    }
    return result;
  }, []);

  return <group>{buildings}</group>;
};

// El Panecillo with Virgin statue - iconic landmark
const ElPanecillo = () => {
  return (
    <group position={[-3, 1.8, -3]}>
      {/* Hill base enhancement */}
      <mesh position={[0, -0.8, 0]} castShadow>
        <coneGeometry args={[1.5, 1.2, 8]} />
        <meshStandardMaterial color="#4A7C59" flatShading roughness={0.9} />
      </mesh>
      
      {/* Pedestal */}
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.35, 0.5, 8]} />
        <meshStandardMaterial color="#D4D4D4" flatShading roughness={0.6} />
      </mesh>
      
      {/* Virgin statue base */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.4, 8]} />
        <meshStandardMaterial color="#E8E8E8" flatShading roughness={0.5} />
      </mesh>
      
      {/* Virgin body */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <coneGeometry args={[0.12, 0.5, 8]} />
        <meshStandardMaterial color="#87CEEB" flatShading roughness={0.4} metalness={0.2} />
      </mesh>
      
      {/* Wings */}
      <mesh position={[0.15, 0.7, 0]} rotation={[0, 0, -0.3]} castShadow>
        <boxGeometry args={[0.25, 0.02, 0.15]} />
        <meshStandardMaterial color="#FFD700" flatShading roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[-0.15, 0.7, 0]} rotation={[0, 0, 0.3]} castShadow>
        <boxGeometry args={[0.25, 0.02, 0.15]} />
        <meshStandardMaterial color="#FFD700" flatShading roughness={0.3} metalness={0.5} />
      </mesh>
      
      {/* Halo */}
      <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.12, 0.015, 8, 16]} />
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
};

// Basilica del Voto Nacional - Gothic architecture
const Basilica = () => {
  return (
    <group position={[-0.5, 0.1, -0.3]}>
      {/* Main nave */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.8]} />
        <meshStandardMaterial color="#8B7355" flatShading roughness={0.8} />
      </mesh>
      
      {/* Front facade */}
      <mesh position={[0, 0.4, 0.35]} castShadow>
        <boxGeometry args={[0.6, 0.7, 0.15]} />
        <meshStandardMaterial color="#9B8365" flatShading roughness={0.75} />
      </mesh>
      
      {/* Twin towers */}
      {[-0.22, 0.22].map((xOffset, i) => (
        <group key={i} position={[xOffset, 0, 0.35]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <boxGeometry args={[0.15, 0.8, 0.15]} />
            <meshStandardMaterial color="#7B6345" flatShading roughness={0.8} />
          </mesh>
          {/* Spire */}
          <mesh position={[0, 1.15, 0]} castShadow>
            <coneGeometry args={[0.08, 0.35, 4]} />
            <meshStandardMaterial color="#5B4335" flatShading roughness={0.7} />
          </mesh>
          {/* Cross */}
          <mesh position={[0, 1.38, 0]}>
            <boxGeometry args={[0.02, 0.08, 0.02]} />
            <meshStandardMaterial color="#FFD700" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
      
      {/* Central dome */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <sphereGeometry args={[0.15, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#6B5345" flatShading roughness={0.7} />
      </mesh>
      
      {/* Rose window (simplified) */}
      <mesh position={[0, 0.5, 0.43]}>
        <circleGeometry args={[0.08, 8]} />
        <meshStandardMaterial color="#4A90D9" emissive="#4A90D9" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
};

// Plaza Grande with Presidential Palace
const PlazaGrande = () => {
  return (
    <group position={[-1, 0.02, -0.5]}>
      {/* Plaza floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.8, 0.8]} />
        <meshStandardMaterial color="#C4B8A8" roughness={0.9} />
      </mesh>
      
      {/* Central fountain */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.12, 8]} />
        <meshStandardMaterial color="#888888" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#5B9BD5" transparent opacity={0.7} />
      </mesh>
      
      {/* Presidential Palace */}
      <mesh position={[0, 0.2, -0.5]} castShadow>
        <boxGeometry args={[0.9, 0.35, 0.2]} />
        <meshStandardMaterial color="#F5F5F0" flatShading roughness={0.7} />
      </mesh>
      {/* Palace columns */}
      {[-0.35, -0.2, 0, 0.2, 0.35].map((x, i) => (
        <mesh key={i} position={[x, 0.18, -0.38]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
          <meshStandardMaterial color="#E8E8E0" roughness={0.6} />
        </mesh>
      ))}
      
      {/* Cathedral side */}
      <mesh position={[0.5, 0.25, 0]} castShadow>
        <boxGeometry args={[0.2, 0.45, 0.6]} />
        <meshStandardMaterial color="#D4C4A8" flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0.5, 0.55, 0.2]} castShadow>
        <coneGeometry args={[0.06, 0.2, 4]} />
        <meshStandardMaterial color="#8B7355" flatShading />
      </mesh>
    </group>
  );
};

// Mitad del Mundo Monument
const MitadMonument = () => {
  return (
    <group position={[6, 0.5, 7]}>
      {/* Plaza base */}
      <mesh position={[0, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1, 16]} />
        <meshStandardMaterial color="#C4B8A8" roughness={0.9} />
      </mesh>
      
      {/* Equator line */}
      <mesh position={[0, -0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 0.05]} />
        <meshStandardMaterial color="#E85D04" emissive="#E85D04" emissiveIntensity={0.3} />
      </mesh>
      
      {/* Monument base - stepped pyramid */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.7, 0.15, 0.7]} />
        <meshStandardMaterial color="#D4A574" flatShading roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[0.55, 0.15, 0.55]} />
        <meshStandardMaterial color="#C49564" flatShading roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.4, 0.15, 0.4]} />
        <meshStandardMaterial color="#B48554" flatShading roughness={0.7} />
      </mesh>
      
      {/* Main tower */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[0.25, 0.75, 0.25]} />
        <meshStandardMaterial color="#E8D4B8" flatShading roughness={0.6} />
      </mesh>
      
      {/* Globe on top */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#FFD700" metalness={0.7} roughness={0.2} />
      </mesh>
      
      {/* Globe ring */}
      <mesh position={[0, 1.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.015, 8, 24]} />
        <meshStandardMaterial color="#B8860B" metalness={0.6} roughness={0.3} />
      </mesh>
      
      {/* Directional markers */}
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((rot, i) => (
        <mesh key={i} position={[Math.sin(rot) * 0.9, 0, Math.cos(rot) * 0.9]} rotation={[0, rot, 0]}>
          <boxGeometry args={[0.15, 0.08, 0.02]} />
          <meshStandardMaterial color="#8B4513" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

// Forest areas around the city
const ForestAreas = () => {
  const trees = useMemo(() => {
    const result: React.ReactNode[] = [];
    
    // Different tree types
    const createPineTree = (key: string, pos: [number, number, number], scale: number) => (
      <group key={key} position={pos} scale={scale}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.05, 0.3, 5]} />
          <meshStandardMaterial color="#4A3728" flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.4, 0]} castShadow>
          <coneGeometry args={[0.15, 0.35, 6]} />
          <meshStandardMaterial color="#1B4D3E" flatShading roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow>
          <coneGeometry args={[0.1, 0.25, 6]} />
          <meshStandardMaterial color="#228B22" flatShading roughness={0.85} />
        </mesh>
      </group>
    );

    const createBroadTree = (key: string, pos: [number, number, number], scale: number) => (
      <group key={key} position={pos} scale={scale}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.06, 0.4, 5]} />
          <meshStandardMaterial color="#5D4037" flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow>
          <dodecahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#2E7D32" flatShading roughness={0.8} />
        </mesh>
      </group>
    );

    // Western slopes (Pichincha)
    for (let i = 0; i < 40; i++) {
      const x = -10 + Math.random() * 4;
      const z = -8 + Math.random() * 16;
      const y = Math.abs(x + 8) * 0.15;
      const scale = 0.6 + Math.random() * 0.6;
      result.push(createPineTree(`pine-w-${i}`, [x, y, z], scale));
    }

    // Eastern hills
    for (let i = 0; i < 25; i++) {
      const x = 10 + Math.random() * 4;
      const z = -5 + Math.random() * 12;
      const scale = 0.5 + Math.random() * 0.5;
      result.push(createBroadTree(`broad-e-${i}`, [x, 0.2, z], scale));
    }

    // Northern area (towards Mitad del Mundo)
    for (let i = 0; i < 20; i++) {
      const x = 3 + Math.random() * 6;
      const z = 9 + Math.random() * 5;
      const scale = 0.4 + Math.random() * 0.4;
      result.push(Math.random() > 0.5 
        ? createPineTree(`pine-n-${i}`, [x, 0.3, z], scale)
        : createBroadTree(`broad-n-${i}`, [x, 0.3, z], scale)
      );
    }

    // Scattered around city edges
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 6 + Math.random() * 6;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(x) < 5 && Math.abs(z) < 5) continue;
      const scale = 0.4 + Math.random() * 0.5;
      result.push(createBroadTree(`broad-s-${i}`, [x, 0.15, z], scale));
    }

    return result;
  }, []);

  return <group>{trees}</group>;
};

// Parks within the city
const Parks = () => {
  return (
    <group>
      {/* Parque El Ejido */}
      <group position={[1, 0.02, 1]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.6, 12]} />
          <meshStandardMaterial color="#4CAF50" roughness={0.9} />
        </mesh>
        {/* Park trees */}
        {[...Array(8)].map((_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(angle) * 0.4, 0, Math.sin(angle) * 0.4]}>
              <mesh position={[0, 0.15, 0]} castShadow>
                <cylinderGeometry args={[0.02, 0.03, 0.2, 5]} />
                <meshStandardMaterial color="#5D4037" flatShading />
              </mesh>
              <mesh position={[0, 0.3, 0]} castShadow>
                <sphereGeometry args={[0.1, 6, 6]} />
                <meshStandardMaterial color="#388E3C" flatShading />
              </mesh>
            </group>
          );
        })}
        {/* Fountain */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 0.08, 8]} />
          <meshStandardMaterial color="#78909C" roughness={0.5} />
        </mesh>
      </group>

      {/* La Carolina Park (larger, northern) */}
      <group position={[2.5, 0.02, 3.5]}>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 6]} receiveShadow>
          <planeGeometry args={[1.5, 0.8]} />
          <meshStandardMaterial color="#66BB6A" roughness={0.9} />
        </mesh>
        {/* Lake */}
        <mesh position={[0.3, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.2, 16]} />
          <meshStandardMaterial color="#4FC3F7" transparent opacity={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

// Main roads
const Roads = () => {
  const roadMaterial = useMemo(() => (
    <meshStandardMaterial color="#4A4A4A" roughness={0.95} />
  ), []);

  return (
    <group position={[0, 0.03, 0]}>
      {/* Main avenue (Av. Amazonas style) */}
      <mesh rotation={[-Math.PI / 2, 0, 0.1]}>
        <planeGeometry args={[0.12, 8]} />
        {roadMaterial}
      </mesh>
      
      {/* Historic center ring */}
      <mesh position={[-1.5, 0, -1]} rotation={[-Math.PI / 2, 0, 0.8]}>
        <planeGeometry args={[0.08, 3]} />
        {roadMaterial}
      </mesh>
      
      {/* Road to Mitad del Mundo */}
      <mesh position={[4, 0, 5.5]} rotation={[-Math.PI / 2, 0, 0.7]}>
        <planeGeometry args={[0.1, 6]} />
        {roadMaterial}
      </mesh>
      
      {/* Cross streets */}
      {[-2, 0, 2, 4].map((z, i) => (
        <mesh key={i} position={[0, 0, z]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[0.06, 4]} />
          {roadMaterial}
        </mesh>
      ))}
    </group>
  );
};

// Atmospheric clouds
const Clouds = () => {
  const cloudsRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = state.clock.elapsedTime * 0.01;
    }
  });

  const clouds = useMemo(() => {
    const result: React.ReactNode[] = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 12 + Math.random() * 5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 8 + Math.random() * 4;
      const scale = 1 + Math.random() * 1.5;

      result.push(
        <group key={i} position={[x, y, z]} scale={scale}>
          <mesh>
            <sphereGeometry args={[0.8, 8, 8]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.85} roughness={1} />
          </mesh>
          <mesh position={[0.5, -0.1, 0.2]}>
            <sphereGeometry args={[0.6, 8, 8]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.8} roughness={1} />
          </mesh>
          <mesh position={[-0.4, 0, 0.3]}>
            <sphereGeometry args={[0.5, 8, 8]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.75} roughness={1} />
          </mesh>
        </group>
      );
    }
    return result;
  }, []);

  return <group ref={cloudsRef}>{clouds}</group>;
};

// Register custom geometry
// const ellipseGeometry = (args: [number, number, number]) => new EllipseGeometry(...args);

// Extend JSX for custom geometry
declare global {
  namespace JSX {
    interface IntrinsicElements {
      ellipseGeometry: { args: [number, number, number] };
    }
  }
}
