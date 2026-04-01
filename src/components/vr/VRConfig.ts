// VR Configuration for optimal performance
// Based on Meta Quest / PCVR standards

export const VR_CONFIG = {
  // Stereo camera settings
  stereo: {
    ipd: 0.064, // Standard interpupillary distance in meters
    enabled: true,
  },
  
  // Target performance metrics
  performance: {
    targetFPS: 90,
    minFPS: 72, // Quest 2 minimum
    maxFPS: 120, // Quest Pro / PCVR
  },
  
  // Resolution settings
  resolution: {
    // Per-eye resolution targets
    standard: { width: 1832, height: 1920 }, // Quest 2 native
    high: { width: 2064, height: 2208 }, // Quest 3 native  
    ultra: { width: 4096, height: 4096 }, // 4K per eye
    max: { width: 8192, height: 8192 }, // 8K per eye (PCVR)
  },
  
  // Render quality settings
  quality: {
    antialias: true,
    pixelRatio: Math.min(window.devicePixelRatio, 2), // Cap for performance
    powerPreference: 'high-performance' as const,
    shadowMapEnabled: false, // Disable for VR performance
    toneMapping: 'ACESFilmic',
  },
  
  // Panorama sphere settings
  panorama: {
    radius: 50,
    segments: 64, // High detail for smooth sphere
    textureAnisotropy: 16, // Maximum texture quality
  },
  
  // Performance optimization flags
  optimization: {
    frustumCulling: true,
    instancedRendering: true,
    maxParticles: 100, // Reduced for VR
    maxCreatures: 8, // Reduced for VR
    lodEnabled: true,
    textureCompression: true,
  },
} as const;

// WebXR session configuration
export const WEBXR_CONFIG = {
  referenceSpace: 'local-floor',
  sessionMode: 'immersive-vr',
  optionalFeatures: [
    'local-floor',
    'bounded-floor', 
    'hand-tracking',
    'layers',
  ],
  requiredFeatures: ['local-floor'],
} as const;

// Get optimal settings based on device capabilities
export function getOptimalSettings() {
  const gpu = (navigator as any).gpu;
  const isHighEnd = gpu || window.devicePixelRatio >= 2;
  
  return {
    particleCount: isHighEnd ? 100 : 50,
    creatureCount: isHighEnd ? 8 : 4,
    textureQuality: isHighEnd ? 'high' : 'standard',
    effectsEnabled: isHighEnd,
  };
}
