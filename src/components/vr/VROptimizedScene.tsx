import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VR_CONFIG, getOptimalSettings } from './VRConfig';

// Performance monitor for maintaining 90 FPS
export function PerformanceMonitor() {
  const { gl } = useThree();
  const frameTimesRef = useRef<number[]>([]);
  const lastTimeRef = useRef(performance.now());

  useFrame(() => {
    const now = performance.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;

    // Track last 60 frame times
    frameTimesRef.current.push(delta);
    if (frameTimesRef.current.length > 60) {
      frameTimesRef.current.shift();
    }

    // Calculate average FPS
    const avgDelta = frameTimesRef.current.reduce((a, b) => a + b, 0) / frameTimesRef.current.length;
    const fps = 1000 / avgDelta;

    // Dynamic quality adjustment for maintaining 90 FPS
    if (fps < VR_CONFIG.performance.minFPS) {
      gl.setPixelRatio(Math.max(1, gl.getPixelRatio() - 0.1));
    } else if (fps > VR_CONFIG.performance.targetFPS && gl.getPixelRatio() < VR_CONFIG.quality.pixelRatio) {
      gl.setPixelRatio(Math.min(VR_CONFIG.quality.pixelRatio, gl.getPixelRatio() + 0.05));
    }
  });

  return null;
}

// Optimized renderer settings for VR
export function VRRendererOptimizer() {
  const { gl, scene } = useThree();

  useEffect(() => {
    // Optimize renderer
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.NoToneMapping;
    
    // Disable shadows for performance
    gl.shadowMap.enabled = false;
    
    // Enable XR only if available
    if ('xr' in navigator) {
      gl.xr.enabled = true;
    }

    // Keep matrixAutoUpdate enabled for proper rendering
    scene.matrixAutoUpdate = true;
    
    return () => {
      gl.xr.enabled = false;
    };
  }, [gl, scene]);

  return null;
}

// Stereo camera rig for VR with proper IPD
export function StereoCameraRig() {
  const { camera, gl } = useThree();
  const rigRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      // Set up for stereo rendering
      camera.near = 0.1;
      camera.far = 1000;
      camera.fov = 90; // Wider FOV for VR
      camera.updateProjectionMatrix();
    }
  }, [camera]);

  useFrame(() => {
    // Sync with XR camera if in VR mode
    if (gl.xr.isPresenting && rigRef.current) {
      const xrCamera = gl.xr.getCamera();
      rigRef.current.position.copy(xrCamera.position);
      rigRef.current.quaternion.copy(xrCamera.quaternion);
    }
  });

  return <group ref={rigRef} />;
}

// LOD (Level of Detail) wrapper for VR optimization
export function VRLodGroup({ 
  children, 
  distances = [10, 25, 50] 
}: { 
  children: React.ReactNode; 
  distances?: number[];
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useFrame(() => {
    if (!groupRef.current) return;
    
    const distance = camera.position.distanceTo(groupRef.current.position);
    
    // Adjust visibility based on distance for performance
    groupRef.current.visible = distance < distances[2];
    
    // Could implement actual LOD switching here
    groupRef.current.children.forEach((child) => {
      if (child instanceof THREE.Mesh) {
        // Reduce detail for distant objects
        child.frustumCulled = VR_CONFIG.optimization.frustumCulling;
      }
    });
  });

  return <group ref={groupRef}>{children}</group>;
}

// Texture optimizer for VR
export function useOptimizedTexture(texture: THREE.Texture | null) {
  useEffect(() => {
    if (!texture) return;
    
    // Optimize texture settings for VR
    texture.anisotropy = VR_CONFIG.panorama.textureAnisotropy;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.colorSpace = THREE.SRGBColorSpace;
    
    // Ensure proper wrapping for panoramas
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    
    texture.needsUpdate = true;
  }, [texture]);
  
  return texture;
}

// VR Enter button component
export function VREnterButton() {
  return (
    <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-20">
      <button
        onClick={async () => {
          if ('xr' in navigator) {
            try {
              const xr = navigator.xr as XRSystem;
              const supported = await xr.isSessionSupported('immersive-vr');
              if (supported) {
                const session = await xr.requestSession('immersive-vr', {
                  optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
                });
                console.log('VR Session started', session);
              } else {
                console.log('VR not supported on this device');
              }
            } catch (e) {
              console.error('Error starting VR session:', e);
            }
          }
        }}
        className="glass px-6 py-3 rounded-full text-primary font-medium hover:bg-primary/20 transition-all flex items-center gap-2"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3l-2 2-2-2H4a2 2 0 0 1-2-2V8z" />
          <circle cx="8" cy="12" r="2" />
          <circle cx="16" cy="12" r="2" />
        </svg>
        Enter VR
      </button>
    </div>
  );
}

// Export optimal settings helper
export { getOptimalSettings };
