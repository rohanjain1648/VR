import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music2, X, Flame, Droplets, Wind, CloudRain, Bird, Waves, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface SoundLayer {
  id: string;
  name: string;
  icon: typeof Flame;
  url: string;
  color: string;
}

const soundLayers: SoundLayer[] = [
  { id: 'rain', name: 'Rain', icon: CloudRain, url: 'https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3', color: 'hsl(var(--secondary))' },
  { id: 'fire', name: 'Fire', icon: Flame, url: 'https://assets.mixkit.co/active_storage/sfx/2527/2527-preview.mp3', color: 'hsl(var(--accent))' },
  { id: 'wind', name: 'Wind', icon: Wind, url: 'https://assets.mixkit.co/active_storage/sfx/2524/2524-preview.mp3', color: 'hsl(var(--muted-foreground))' },
  { id: 'water', name: 'Water', icon: Droplets, url: 'https://assets.mixkit.co/active_storage/sfx/2468/2468-preview.mp3', color: 'hsl(var(--secondary))' },
  { id: 'birds', name: 'Birds', icon: Bird, url: 'https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3', color: 'hsl(var(--primary))' },
  { id: 'waves', name: 'Waves', icon: Waves, url: 'https://assets.mixkit.co/active_storage/sfx/2435/2435-preview.mp3', color: 'hsl(var(--secondary))' },
  { id: 'thunder', name: 'Thunder', icon: Sparkles, url: 'https://assets.mixkit.co/active_storage/sfx/2523/2523-preview.mp3', color: 'hsl(var(--mountain))' },
];

interface SoundscapeMixerProps {
  globalVolume: number;
  isMuted: boolean;
}

export default function SoundscapeMixer({ globalVolume, isMuted }: SoundscapeMixerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeLayers, setActiveLayers] = useState<Record<string, number>>({});
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  const normalizedGlobal = globalVolume / 100;

  // Update all audio volumes when global volume or mute changes
  useEffect(() => {
    Object.entries(activeLayers).forEach(([id, layerVol]) => {
      const audio = audioRefs.current[id];
      if (audio) {
        audio.volume = isMuted ? 0 : Math.min((layerVol / 100) * normalizedGlobal, 1);
      }
    });
  }, [globalVolume, isMuted, activeLayers, normalizedGlobal]);

  const toggleLayer = useCallback((layer: SoundLayer) => {
    setActiveLayers(prev => {
      if (prev[layer.id] !== undefined) {
        // Stop and remove
        const audio = audioRefs.current[layer.id];
        if (audio) {
          audio.pause();
          audio.src = '';
          delete audioRefs.current[layer.id];
        }
        const next = { ...prev };
        delete next[layer.id];
        return next;
      } else {
        // Start playing
        const audio = new Audio(layer.url);
        audio.loop = true;
        audio.volume = isMuted ? 0 : 0.5 * normalizedGlobal;
        audio.play().catch(console.error);
        audioRefs.current[layer.id] = audio;
        return { ...prev, [layer.id]: 50 };
      }
    });
  }, [isMuted, normalizedGlobal]);

  const setLayerVolume = useCallback((id: string, vol: number) => {
    setActiveLayers(prev => ({ ...prev, [id]: vol }));
    const audio = audioRefs.current[id];
    if (audio) {
      audio.volume = isMuted ? 0 : Math.min((vol / 100) * normalizedGlobal, 1);
    }
  }, [isMuted, normalizedGlobal]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      Object.values(audioRefs.current).forEach(audio => {
        audio.pause();
        audio.src = '';
      });
    };
  }, []);

  const activeCount = Object.keys(activeLayers).length;

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            className={`h-10 w-10 rounded-lg transition-all relative ${
              isOpen || activeCount > 0
                ? 'bg-primary/20 text-primary'
                : 'hover:bg-secondary/50'
            }`}
          >
            <Music2 className="h-5 w-5" />
            {activeCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                {activeCount}
              </span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>Soundscape Mixer</TooltipContent>
      </Tooltip>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-24 right-4 z-30 glass rounded-2xl p-4 w-72"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">🎵 Soundscape Mixer</h3>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsOpen(false)}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Blend sounds to create your perfect ambience</p>

            <div className="space-y-2.5">
              {soundLayers.map(layer => {
                const Icon = layer.icon;
                const isActive = activeLayers[layer.id] !== undefined;
                const vol = activeLayers[layer.id] ?? 0;

                return (
                  <div key={layer.id} className="flex items-center gap-3">
                    <button
                      onClick={() => toggleLayer(layer)}
                      className={`p-2 rounded-lg transition-all shrink-0 ${
                        isActive
                          ? 'bg-primary/20 text-primary'
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                    <span className={`text-xs w-14 shrink-0 ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {layer.name}
                    </span>
                    <div className="flex-1">
                      <Slider
                        value={[isActive ? vol : 0]}
                        onValueChange={v => isActive && setLayerVolume(layer.id, v[0])}
                        max={100}
                        step={1}
                        disabled={!isActive}
                        className="cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
