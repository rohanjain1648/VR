import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import forestPanorama from '@/assets/forest-panorama.jpg';
import oceanPanorama from '@/assets/ocean-panorama.jpg';
import mountainPanorama from '@/assets/mountain-panorama.jpg';
import kidsBeachPanorama from '@/assets/kids-beach-panorama.jpg';
import teenMeadowPanorama from '@/assets/teen-meadow-panorama.jpg';
import adultLakePanorama from '@/assets/adult-lake-panorama.jpg';
import seniorGardenPanorama from '@/assets/senior-garden-panorama.jpg';
import snowWorldPanorama from '@/assets/snow-world-panorama.jpg';
import oceanExplorationPanorama from '@/assets/ocean-exploration-panorama.jpg';
import spaceJourneyPanorama from '@/assets/space-journey-panorama.jpg';
import fireplacePanorama from '@/assets/fireplace-panorama.jpg';
import thunderstormPanorama from '@/assets/thunderstorm-panorama.jpg';
import waterfallPanorama from '@/assets/waterfall-panorama.jpg';
import cloudsPanorama from '@/assets/clouds-panorama.jpg';
import horizonPanorama from '@/assets/horizon-panorama.jpg';
import zenGardenPanorama from '@/assets/zen-garden-panorama.jpg';
import rainyWindowPanorama from '@/assets/rainy-window-panorama.jpg';
import stargazingPanorama from '@/assets/stargazing-panorama.jpg';
import desertOasisPanorama from '@/assets/desert-oasis-panorama.jpg';
import AnimatedCreatures from './vr/AnimatedCreatures';
import SnowballGame from './vr/SnowballGame';
import { PerformanceMonitor, VRRendererOptimizer, StereoCameraRig, VREnterButton } from './vr/VROptimizedScene';
import { VR_CONFIG } from './vr/VRConfig';

type SceneType = 'forest' | 'ocean' | 'mountain' | 'kids-beach' | 'teen-meadow' | 'adult-lake' | 'senior-garden' | 'snow-world' | 'ocean-exploration' | 'space-journey' | 'fireplace' | 'thunderstorm' | 'waterfall' | 'clouds' | 'horizon' | 'zen-garden' | 'rainy-window' | 'stargazing' | 'desert-oasis';

interface VRSceneProps {
  scene: SceneType;
  isPlaying: boolean;
}

const sceneTextures: Record<SceneType, string> = {
  forest: forestPanorama,
  ocean: oceanPanorama,
  mountain: mountainPanorama,
  'kids-beach': kidsBeachPanorama,
  'teen-meadow': teenMeadowPanorama,
  'adult-lake': adultLakePanorama,
  'senior-garden': seniorGardenPanorama,
  'snow-world': snowWorldPanorama,
  'ocean-exploration': oceanExplorationPanorama,
  'space-journey': spaceJourneyPanorama,
  'fireplace': fireplacePanorama,
  'thunderstorm': thunderstormPanorama,
  'waterfall': waterfallPanorama,
  'clouds': cloudsPanorama,
  'horizon': horizonPanorama,
  'zen-garden': zenGardenPanorama,
  'rainy-window': rainyWindowPanorama,
  'stargazing': stargazingPanorama,
  'desert-oasis': desertOasisPanorama,
};

// Optimized floating particles for VR (reduced count for 90 FPS)
function FloatingParticles({ count = 100, color = '#4ade80' }) {
  const mesh = useRef<THREE.Points>(null);
  const optimizedCount = Math.min(count, VR_CONFIG.optimization.maxParticles);
  
  const particles = useMemo(() => {
    const positions = new Float32Array(optimizedCount * 3);
    const sizes = new Float32Array(optimizedCount);
    
    for (let i = 0; i < optimizedCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
      sizes[i] = Math.random() * 0.4 + 0.1;
    }
    
    return { positions, sizes };
  }, [optimizedCount]);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = state.clock.elapsedTime * 0.02;
      mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.1;
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={particles.sizes.length}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.3}
        color={color}
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Optimized atmospheric fog (reduced segments for VR)
function AtmosphericFog() {
  const mesh = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = state.clock.elapsedTime * 0.005;
      const scale = 1 + Math.sin(state.clock.elapsedTime * 0.2) * 0.05;
      mesh.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[40, 24, 24]} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.03}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

// Simple panorama sphere - renders 360 image as background
function PanoramaSphere({ scene }: { scene: SceneType }) {
  const texture = useTexture(sceneTextures[scene]);
  
  useEffect(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    }
  }, [texture]);

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 60, 40]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

// Scene content with VR optimizations
function SceneContent({ scene, isPlaying }: VRSceneProps) {
  const { camera } = useThree();
  
  const particleColors: Record<SceneType, string> = {
    forest: '#4ade80',
    ocean: '#38bdf8',
    mountain: '#a78bfa',
    'kids-beach': '#fbbf24',
    'teen-meadow': '#34d399',
    'adult-lake': '#22d3ee',
    'senior-garden': '#a3e635',
    'snow-world': '#e0f2fe',
    'ocean-exploration': '#06b6d4',
    'space-journey': '#c084fc',
    'fireplace': '#f97316',
    'thunderstorm': '#818cf8',
    'waterfall': '#2dd4bf',
    'clouds': '#f0f9ff',
    'horizon': '#fb923c',
    'zen-garden': '#f9a8d4',
    'rainy-window': '#94a3b8',
    'stargazing': '#a78bfa',
    'desert-oasis': '#fcd34d',
  };

  useEffect(() => {
    camera.position.set(0, 0, 0.1);
    // VR camera optimization
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 90; // Wider FOV for VR
      camera.near = 0.1;
      camera.far = 500; // Reduced for performance
      camera.updateProjectionMatrix();
    }
  }, [camera]);

  return (
    <>
      {/* VR Performance optimizers */}
      <PerformanceMonitor />
      <VRRendererOptimizer />
      <StereoCameraRig />
      
      {/* Main panorama */}
      <PanoramaSphere scene={scene} />
      
      {/* Ambient particles and creatures */}
      {isPlaying && (
        <>
          <FloatingParticles count={80} color={particleColors[scene]} />
          <AtmosphericFog />
          <AnimatedCreatures scene={scene} />
          
          {/* SnowWorld interactive snowball game for pain distraction */}
          {scene === 'snow-world' && <SnowballGame />}
          
          <Stars
            radius={80}
            depth={40}
            count={scene === 'mountain' || scene === 'space-journey' ? 2000 : 800}
            factor={3}
            saturation={0}
            fade
            speed={0.3}
          />
        </>
      )}
      
      {/* Enhanced ambient light for brighter scenes */}
      <ambientLight intensity={1.0} />
      <hemisphereLight intensity={0.3} color="#ffffff" groundColor="#444444" />
    </>
  );
}

// Error boundary component for WebGL issues
function ErrorFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background">
      <div className="text-center p-8">
        <p className="text-destructive text-lg mb-2">Unable to load 3D experience</p>
        <p className="text-muted-foreground text-sm">Please ensure WebGL is enabled in your browser</p>
      </div>
    </div>
  );
}

export default function VRScene({ scene, isPlaying }: VRSceneProps) {
  const [hasError, setHasError] = useState(false);
  const [vrSupported, setVrSupported] = useState(false);

  useEffect(() => {
    // Check WebXR VR support
    if ('xr' in navigator) {
      (navigator.xr as XRSystem).isSessionSupported('immersive-vr').then(setVrSupported);
    }
  }, []);

  if (hasError) {
    return <ErrorFallback />;
  }

  return (
    <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ 
          fov: 90, 
          near: 0.1, 
          far: 500, 
          position: [0, 0, 0.1] 
        }}
        gl={{ 
          antialias: VR_CONFIG.quality.antialias,
          alpha: false,
          powerPreference: VR_CONFIG.quality.powerPreference,
          preserveDrawingBuffer: true,
        }}
        dpr={VR_CONFIG.quality.pixelRatio}
        performance={{ min: 0.5 }}
        onCreated={({ gl }) => {
          gl.xr.enabled = true;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.NoToneMapping;
          gl.toneMappingExposure = 1.5; // Brighter exposure
          console.log('VR-optimized Canvas created');
        }}
        fallback={<ErrorFallback />}
      >
        <SceneContent scene={scene} isPlaying={isPlaying} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping={true}
          dampingFactor={0.05}
          rotateSpeed={-0.3}
          minDistance={0.1}
          maxDistance={0.1}
          minPolarAngle={Math.PI * 0.15}
          maxPolarAngle={Math.PI * 0.85}
        />
      </Canvas>
      
      {/* VR Enter button - only show if VR is supported */}
      {vrSupported && <VREnterButton />}
    </div>
  );
}