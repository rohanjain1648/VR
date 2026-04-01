import { useEffect, useRef, useCallback, useState } from 'react';

type SceneType = 'forest' | 'ocean' | 'mountain' | 'kids-beach' | 'teen-meadow' | 'adult-lake' | 'senior-garden' | 'snow-world' | 'ocean-exploration' | 'space-journey' | 'fireplace' | 'thunderstorm' | 'waterfall' | 'clouds' | 'horizon' | 'zen-garden' | 'rainy-window' | 'stargazing' | 'desert-oasis';

// Reliable royalty-free ambient audio sources from multiple CDNs
const sceneAudioConfig: Record<SceneType, { 
  urls: string[];
  description: string;
  crossfadeDuration: number;
}> = {
  forest: {
    urls: ['https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2432/2432-preview.mp3'],
    description: 'Forest birds and gentle breeze',
    crossfadeDuration: 2000,
  },
  ocean: {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2435/2435-preview.mp3'],
    description: 'Ocean waves on shore',
    crossfadeDuration: 3000,
  },
  mountain: {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2457/2457-preview.mp3'],
    description: 'Mountain wind and atmosphere',
    crossfadeDuration: 2500,
  },
  'kids-beach': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2519/2519-preview.mp3'],
    description: 'Beach waves and seagulls',
    crossfadeDuration: 2000,
  },
  'teen-meadow': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2432/2432-preview.mp3'],
    description: 'Meadow birds and gentle wind',
    crossfadeDuration: 2000,
  },
  'adult-lake': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2468/2468-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2462/2462-preview.mp3'],
    description: 'Calm lake water and nature',
    crossfadeDuration: 2500,
  },
  'senior-garden': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2432/2432-preview.mp3'],
    description: 'Garden birds and peaceful ambiance',
    crossfadeDuration: 2000,
  },
  'snow-world': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2457/2457-preview.mp3'],
    description: 'Cold wind and crystalline sounds',
    crossfadeDuration: 2500,
  },
  'ocean-exploration': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2462/2462-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2468/2468-preview.mp3'],
    description: 'Underwater ambience and whale songs',
    crossfadeDuration: 3000,
  },
  'space-journey': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2457/2457-preview.mp3'],
    description: 'Cosmic drones and celestial tones',
    crossfadeDuration: 3500,
  },
  'fireplace': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2527/2527-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2462/2462-preview.mp3'],
    description: 'Crackling fire and cozy warmth',
    crossfadeDuration: 2000,
  },
  'thunderstorm': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2523/2523-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3'],
    description: 'Rolling thunder and rain',
    crossfadeDuration: 3000,
  },
  'waterfall': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2468/2468-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2462/2462-preview.mp3'],
    description: 'Cascading water and tropical birds',
    crossfadeDuration: 2500,
  },
  'clouds': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2457/2457-preview.mp3'],
    description: 'Gentle high-altitude wind',
    crossfadeDuration: 3000,
  },
  'horizon': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3'],
    description: 'Prairie wind and distant birds',
    crossfadeDuration: 3000,
  },
  'zen-garden': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2468/2468-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3'],
    description: 'Koi pond and wind chimes',
    crossfadeDuration: 2500,
  },
  'rainy-window': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2523/2523-preview.mp3'],
    description: 'Rain on glass and soft thunder',
    crossfadeDuration: 2500,
  },
  'stargazing': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/2432/2432-preview.mp3'],
    description: 'Crickets and night breeze',
    crossfadeDuration: 3000,
  },
  'desert-oasis': {
    urls: ['https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', 'https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3'],
    description: 'Desert wind and oasis birds',
    crossfadeDuration: 2500,
  },
};

interface AmbientAudioProps {
  scene: SceneType;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number; // 0-100
}

export default function AmbientAudio({ scene, isPlaying, isMuted, volume }: AmbientAudioProps) {
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Convert volume from 0-100 to 0-1
  const normalizedVolume = volume / 100;

  // Cleanup function for audio
  const cleanupAudio = useCallback((audio: HTMLAudioElement | null) => {
    if (audio) {
      audio.pause();
      audio.src = '';
      audio.load();
    }
  }, []);

  // Try loading audio with fallback URLs
  const loadAudioWithFallback = useCallback(async (urls: string[]): Promise<HTMLAudioElement | null> => {
    for (const url of urls) {
      try {
        const audio = new Audio();
        audio.crossOrigin = 'anonymous';
        audio.preload = 'auto';
        audio.loop = true;
        
        await new Promise<void>((resolve, reject) => {
          audio.oncanplaythrough = () => resolve();
          audio.onerror = () => reject(new Error(`Failed to load: ${url}`));
          audio.src = url;
          audio.load();
          
          // Timeout after 5 seconds
          setTimeout(() => reject(new Error('Timeout')), 5000);
        });
        
        return audio;
      } catch (error) {
        console.warn(`Audio fallback: ${url} failed, trying next...`);
        continue;
      }
    }
    return null;
  }, []);

  // Crossfade to new audio
  const crossfade = useCallback((fromAudio: HTMLAudioElement | null, toAudio: HTMLAudioElement, duration: number) => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }

    const steps = 20;
    const stepDuration = duration / steps;
    let step = 0;

    const targetVolume = isMuted ? 0 : normalizedVolume;
    toAudio.volume = 0;
    
    toAudio.play().catch(console.error);

    fadeIntervalRef.current = setInterval(() => {
      step++;
      const progress = step / steps;
      
      // Fade in new audio
      toAudio.volume = Math.min(targetVolume * progress, 1);
      
      // Fade out old audio
      if (fromAudio) {
        fromAudio.volume = Math.max(targetVolume * (1 - progress), 0);
      }

      if (step >= steps) {
        if (fadeIntervalRef.current) {
          clearInterval(fadeIntervalRef.current);
        }
        cleanupAudio(fromAudio);
      }
    }, stepDuration);
  }, [normalizedVolume, isMuted, cleanupAudio]);

  // Handle scene changes
  useEffect(() => {
    if (!isPlaying) {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
      }
      return;
    }

    const config = sceneAudioConfig[scene];
    setIsLoading(true);
    
    loadAudioWithFallback(config.urls).then((newAudio) => {
      setIsLoading(false);
      if (!newAudio) {
        console.warn('All audio sources failed for scene:', scene);
        return;
      }
      
      // Crossfade to new audio
      crossfade(currentAudioRef.current, newAudio, config.crossfadeDuration);
      
      // Update current reference
      currentAudioRef.current = newAudio;
    });

    return () => {
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
    };
  }, [scene, isPlaying, crossfade, loadAudioWithFallback]);

  // Handle play/pause
  useEffect(() => {
    if (!currentAudioRef.current) return;

    if (isPlaying) {
      currentAudioRef.current.play().catch(console.error);
    } else {
      currentAudioRef.current.pause();
    }
  }, [isPlaying]);

  // Handle volume changes
  useEffect(() => {
    if (!currentAudioRef.current) return;
    
    const targetVolume = isMuted ? 0 : normalizedVolume;
    currentAudioRef.current.volume = Math.min(Math.max(targetVolume, 0), 1);
  }, [volume, isMuted, normalizedVolume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
      cleanupAudio(currentAudioRef.current);
    };
  }, [cleanupAudio]);

  return null; // Audio-only component, no visual output
}

// Export scene audio descriptions for UI display
export function getSceneAudioDescription(scene: SceneType): string {
  return sceneAudioConfig[scene].description;
}
