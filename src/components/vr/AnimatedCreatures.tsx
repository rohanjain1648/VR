import { useRef, useMemo, memo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VR_CONFIG } from './VRConfig';

type SceneType = 'forest' | 'ocean' | 'mountain' | 'kids-beach' | 'teen-meadow' | 'adult-lake' | 'senior-garden' | 'snow-world' | 'ocean-exploration' | 'space-journey' | 'fireplace' | 'thunderstorm' | 'waterfall' | 'clouds' | 'horizon' | 'zen-garden' | 'rainy-window' | 'stargazing' | 'desert-oasis';

// Memoized geometry instances for performance
const sharedGeometries = {
  sphere: new THREE.SphereGeometry(0.08, 6, 6),
  capsule: new THREE.CapsuleGeometry(0.05, 0.2, 2, 6),
  plane: new THREE.PlaneGeometry(0.3, 0.2),
  cone: new THREE.ConeGeometry(0.1, 0.5, 4),
};

// Butterfly component with flapping wings
function Butterfly({ position, color, speed = 1 }: { position: [number, number, number]; color: string; speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const initialPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (groupRef.current && leftWingRef.current && rightWingRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      
      // Flapping animation
      const flapAngle = Math.sin(t * 8) * 0.6;
      leftWingRef.current.rotation.y = flapAngle;
      rightWingRef.current.rotation.y = -flapAngle;
      
      // Floating path
      groupRef.current.position.x = initialPos.x + Math.sin(t * 0.5) * 3;
      groupRef.current.position.y = initialPos.y + Math.sin(t * 0.7) * 1.5 + Math.cos(t * 0.3) * 0.5;
      groupRef.current.position.z = initialPos.z + Math.cos(t * 0.4) * 3;
      
      // Face movement direction
      groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.5;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh>
        <capsuleGeometry args={[0.05, 0.2, 4, 8]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>
      {/* Left wing */}
      <mesh ref={leftWingRef} position={[0.1, 0, 0]}>
        <planeGeometry args={[0.3, 0.2]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.8} />
      </mesh>
      {/* Right wing */}
      <mesh ref={rightWingRef} position={[-0.1, 0, 0]}>
        <planeGeometry args={[0.3, 0.2]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

// Firefly component with glowing effect
function Firefly({ position, speed = 1 }: { position: [number, number, number]; speed?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const initialPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (meshRef.current && lightRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      
      // Floating path
      meshRef.current.position.x = initialPos.x + Math.sin(t * 0.8) * 2;
      meshRef.current.position.y = initialPos.y + Math.sin(t * 1.2) * 1 + Math.cos(t * 0.5) * 0.5;
      meshRef.current.position.z = initialPos.z + Math.cos(t * 0.6) * 2;
      
      // Pulsing glow
      const glow = 0.5 + Math.sin(t * 3) * 0.5;
      lightRef.current.intensity = glow * 2;
      (meshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.6 + glow * 0.4;
      
      // Update light position
      lightRef.current.position.copy(meshRef.current.position);
    }
  });

  return (
    <>
      <mesh ref={meshRef} position={position}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.8} />
      </mesh>
      <pointLight ref={lightRef} position={position} color="#fef08a" intensity={1} distance={5} />
    </>
  );
}

// Bird/Seagull component
function Bird({ position, color = '#ffffff', speed = 1 }: { position: [number, number, number]; color?: string; speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const initialPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (groupRef.current && leftWingRef.current && rightWingRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      
      // Wing flapping
      const flapAngle = Math.sin(t * 4) * 0.4;
      leftWingRef.current.rotation.z = flapAngle;
      rightWingRef.current.rotation.z = -flapAngle;
      
      // Circular soaring path
      const radius = 15 + Math.sin(t * 0.2) * 5;
      groupRef.current.position.x = initialPos.x + Math.sin(t * 0.3) * radius;
      groupRef.current.position.y = initialPos.y + Math.sin(t * 0.4) * 2;
      groupRef.current.position.z = initialPos.z + Math.cos(t * 0.3) * radius;
      
      // Face movement direction
      groupRef.current.rotation.y = -t * 0.3 + Math.PI / 2;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh>
        <coneGeometry args={[0.1, 0.5, 4]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Left wing */}
      <mesh ref={leftWingRef} position={[0.3, 0, 0]} rotation={[0, 0, 0.2]}>
        <planeGeometry args={[0.5, 0.15]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      {/* Right wing */}
      <mesh ref={rightWingRef} position={[-0.3, 0, 0]} rotation={[0, 0, -0.2]}>
        <planeGeometry args={[0.5, 0.15]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// Dragonfly component
function Dragonfly({ position, speed = 1 }: { position: [number, number, number]; speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const wingsRef = useRef<THREE.Group>(null);
  const initialPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (groupRef.current && wingsRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      
      // Super fast wing vibration
      wingsRef.current.rotation.y = Math.sin(t * 30) * 0.3;
      
      // Darting movement
      groupRef.current.position.x = initialPos.x + Math.sin(t * 1.5) * 4;
      groupRef.current.position.y = initialPos.y + Math.sin(t * 2) * 1.5;
      groupRef.current.position.z = initialPos.z + Math.cos(t * 1.2) * 4;
      
      // Face direction
      groupRef.current.rotation.y = Math.atan2(
        Math.cos(t * 1.5) * 4,
        -Math.sin(t * 1.2) * 4
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh>
        <capsuleGeometry args={[0.03, 0.4, 4, 8]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      {/* Wings group */}
      <group ref={wingsRef}>
        {/* Four wings */}
        <mesh position={[0.15, 0, 0.05]} rotation={[0, 0, 0.1]}>
          <planeGeometry args={[0.25, 0.08]} />
          <meshBasicMaterial color="#a5f3fc" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
        <mesh position={[-0.15, 0, 0.05]} rotation={[0, 0, -0.1]}>
          <planeGeometry args={[0.25, 0.08]} />
          <meshBasicMaterial color="#a5f3fc" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
        <mesh position={[0.15, 0, -0.05]} rotation={[0, 0, 0.1]}>
          <planeGeometry args={[0.2, 0.06]} />
          <meshBasicMaterial color="#a5f3fc" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
        <mesh position={[-0.15, 0, -0.05]} rotation={[0, 0, -0.1]}>
          <planeGeometry args={[0.2, 0.06]} />
          <meshBasicMaterial color="#a5f3fc" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
      </group>
    </group>
  );
}

// Fish component for ocean
function Fish({ position, color = '#38bdf8', speed = 1 }: { position: [number, number, number]; color?: string; speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const initialPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (groupRef.current && tailRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      
      // Tail wagging
      tailRef.current.rotation.y = Math.sin(t * 8) * 0.4;
      
      // Swimming path
      groupRef.current.position.x = initialPos.x + Math.sin(t * 0.5) * 8;
      groupRef.current.position.y = initialPos.y + Math.sin(t * 0.8) * 2;
      groupRef.current.position.z = initialPos.z + Math.cos(t * 0.6) * 8;
      
      // Face movement direction
      groupRef.current.rotation.y = -Math.atan2(
        Math.cos(t * 0.5) * 8,
        -Math.sin(t * 0.6) * 8
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Tail */}
      <mesh ref={tailRef} position={[-0.2, 0, 0]}>
        <coneGeometry args={[0.1, 0.2, 4]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

// Scene-specific creature configurations
const sceneCreatures: Record<SceneType, { type: string; count: number; colors?: string[] }> = {
  forest: { type: 'firefly', count: 15 },
  ocean: { type: 'fish', count: 12, colors: ['#38bdf8', '#0ea5e9', '#60a5fa', '#818cf8'] },
  mountain: { type: 'bird', count: 6, colors: ['#e5e5e5', '#d4d4d4', '#a3a3a3'] },
  'kids-beach': { type: 'seagull', count: 8, colors: ['#ffffff', '#f5f5f5'] },
  'teen-meadow': { type: 'butterfly', count: 12, colors: ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#fbbf24'] },
  'adult-lake': { type: 'dragonfly', count: 8 },
  'senior-garden': { type: 'butterfly', count: 10, colors: ['#fb923c', '#fbbf24', '#a78bfa', '#f472b6', '#4ade80'] },
  'snow-world': { type: 'bird', count: 4, colors: ['#e0f2fe', '#bae6fd', '#7dd3fc'] },
  'ocean-exploration': { type: 'fish', count: 15, colors: ['#06b6d4', '#22d3ee', '#67e8f9', '#0ea5e9', '#f472b6'] },
  'space-journey': { type: 'firefly', count: 20 },
  'fireplace': { type: 'firefly', count: 8 },
  'thunderstorm': { type: 'bird', count: 3, colors: ['#64748b', '#475569'] },
  'waterfall': { type: 'butterfly', count: 10, colors: ['#2dd4bf', '#14b8a6', '#5eead4', '#34d399'] },
  'clouds': { type: 'bird', count: 5, colors: ['#ffffff', '#f8fafc', '#e0f2fe'] },
  'horizon': { type: 'bird', count: 4, colors: ['#1c1917', '#292524'] },
  'zen-garden': { type: 'fish', count: 8, colors: ['#fb923c', '#f97316', '#ea580c', '#ffffff'] },
  'rainy-window': { type: 'firefly', count: 3 },
  'stargazing': { type: 'firefly', count: 25 },
  'desert-oasis': { type: 'bird', count: 5, colors: ['#78716c', '#57534e', '#44403c'] },
};

// Generate random positions in a sphere around the viewer (optimized for VR)
function generatePositions(count: number, minRadius: number = 8, maxRadius: number = 25): [number, number, number][] {
  // Limit count for VR performance
  const optimizedCount = Math.min(count, VR_CONFIG.optimization.maxCreatures);
  const positions: [number, number, number][] = [];
  
  for (let i = 0; i < optimizedCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = minRadius + Math.random() * (maxRadius - minRadius);
    positions.push([
      radius * Math.sin(phi) * Math.cos(theta),
      (Math.random() - 0.3) * 8, // Keep within comfortable view
      radius * Math.sin(phi) * Math.sin(theta),
    ]);
  }
  return positions;
}

export default function AnimatedCreatures({ scene }: { scene: SceneType }) {
  const config = sceneCreatures[scene];
  const positions = useMemo(() => generatePositions(config.count), [config.count]);
  const colors = config.colors || ['#ffffff'];

  return (
    <group>
      {positions.map((pos, i) => {
        const color = colors[i % colors.length];
        const speed = 0.8 + Math.random() * 0.4;

        switch (config.type) {
          case 'firefly':
            return <Firefly key={i} position={pos} speed={speed} />;
          case 'butterfly':
            return <Butterfly key={i} position={pos} color={color} speed={speed} />;
          case 'bird':
          case 'seagull':
            return <Bird key={i} position={pos} color={color} speed={speed} />;
          case 'dragonfly':
            return <Dragonfly key={i} position={pos} speed={speed} />;
          case 'fish':
            return <Fish key={i} position={pos} color={color} speed={speed} />;
          default:
            return null;
        }
      })}
    </group>
  );
}
