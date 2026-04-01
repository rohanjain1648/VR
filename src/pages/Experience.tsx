import { useState, useCallback, useRef, Suspense, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import VRScene from '@/components/VRScene';
import BreathingGuide from '@/components/BreathingGuide';
import ControlPanel from '@/components/ControlPanel';
import AmbientParticles from '@/components/AmbientParticles';
import AmbientAudio, { getSceneAudioDescription } from '@/components/AmbientAudio';
import TherapistCompanion from '@/components/TherapistCompanion';
import SessionAnalytics from '@/components/SessionAnalytics';
import { Loader2, Volume2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

type SceneType = 'forest' | 'ocean' | 'mountain' | 'kids-beach' | 'teen-meadow' | 'adult-lake' | 'senior-garden' | 'snow-world' | 'ocean-exploration' | 'space-journey' | 'fireplace' | 'thunderstorm' | 'waterfall' | 'clouds' | 'horizon' | 'zen-garden' | 'rainy-window' | 'stargazing' | 'desert-oasis';

const validScenes: SceneType[] = ['forest', 'ocean', 'mountain', 'kids-beach', 'teen-meadow', 'adult-lake', 'senior-garden', 'snow-world', 'ocean-exploration', 'space-journey', 'fireplace', 'thunderstorm', 'waterfall', 'clouds', 'horizon', 'zen-garden', 'rainy-window', 'stargazing', 'desert-oasis'];

const sceneNames: Record<SceneType, string> = {
  'forest': '🌲 Forest Retreat',
  'ocean': '🌊 Ocean Calm',
  'mountain': '⛰️ Mountain Peak',
  'kids-beach': '🏖️ Kids Beach',
  'teen-meadow': '🌿 Teen Meadow',
  'adult-lake': '💧 Lake Serenity',
  'senior-garden': '🌻 Garden Social',
  'snow-world': '❄️ SnowWorld',
  'ocean-exploration': '🐬 Ocean Exploration',
  'space-journey': '🚀 Space Journey',
  'fireplace': '🔥 Cozy Fireplace',
  'thunderstorm': '⛈️ Thunderstorm',
  'waterfall': '💦 Tropical Waterfall',
  'clouds': '☁️ Above the Clouds',
  'horizon': '🌅 Sunset Horizon',
  'zen-garden': '🌸 Zen Garden',
  'rainy-window': '🌧️ Rainy Window',
  'stargazing': '🌌 Stargazing',
  'desert-oasis': '🏜️ Desert Oasis',
};

function LoadingFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Loading immersive experience...</p>
      </div>
    </div>
  );
}

export default function Experience() {
  const { scene } = useParams<{ scene: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Validate scene parameter
  const currentScene: SceneType = validScenes.includes(scene as SceneType) 
    ? (scene as SceneType) 
    : 'forest';

  // Get initial audio settings from URL params
  const initialMuted = searchParams.get('muted') === 'true';
  const initialVolume = parseInt(searchParams.get('volume') || '70', 10);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [volume, setVolume] = useState(initialVolume);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showBackButton, setShowBackButton] = useState(true);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Mark as loaded after a short delay
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Hide back button after 5 seconds of inactivity
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    const showButton = () => {
      setShowBackButton(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setShowBackButton(false), 5000);
    };

    showButton();
    window.addEventListener('mousemove', showButton);
    window.addEventListener('touchstart', showButton);

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('mousemove', showButton);
      window.removeEventListener('touchstart', showButton);
    };
  }, []);

  const handleFullscreen = useCallback(() => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  }, []);

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-background"
    >
      {/* 3D VR Scene */}
      {isLoaded && (
        <Suspense fallback={<LoadingFallback />}>
          <VRScene scene={currentScene} isPlaying={isPlaying} />
        </Suspense>
      )}

      {/* Show loading until scene loads */}
      {!isLoaded && <LoadingFallback />}

      {/* Ambient overlay particles */}
      {isPlaying && <AmbientParticles count={20} />}

      {/* Ambient Audio */}
      <AmbientAudio
        scene={currentScene}
        isPlaying={isPlaying}
        isMuted={isMuted}
        volume={volume}
      />

      {/* Breathing Guide Overlay */}
      <BreathingGuide
        isActive={isBreathingActive}
        onToggle={() => setIsBreathingActive(!isBreathingActive)}
      />

      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: showBackButton ? 1 : 0, x: 0 }}
        transition={{ duration: 0.3 }}
        className="absolute top-4 left-4 z-20"
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="glass hover:bg-white/20 gap-2"
        >
          <Home className="w-4 h-4" />
          <span className="hidden sm:inline">Change Scene</span>
        </Button>
      </motion.div>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-0 left-0 right-0 z-10 p-4 sm:p-6 pointer-events-none"
      >
        <div className="flex items-center justify-center sm:justify-end">
          {/* Scene info badge with audio indicator */}
          <motion.div 
            className="glass-light px-4 py-2 rounded-full flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <span className="text-sm text-foreground/80">
              {sceneNames[currentScene]}
            </span>
            {!isMuted && isPlaying && (
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5 text-primary" />
              </motion.div>
            )}
          </motion.div>
        </div>
      </motion.header>

      {/* Audio description tooltip */}
      {!isMuted && isPlaying && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5 }}
          className="absolute top-20 right-4 sm:right-6 z-10"
        >
          <div className="glass-light px-3 py-1.5 rounded-lg">
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Volume2 className="w-3 h-3" />
              {getSceneAudioDescription(currentScene)}
            </p>
          </div>
        </motion.div>
      )}

      {/* AI Therapist Companion */}
      <TherapistCompanion scene={currentScene} />

      {/* Session Analytics */}
      <SessionAnalytics currentScene={currentScene} isPlaying={isPlaying} />

      {/* Bottom Controls */}
      <motion.footer
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-6"
      >
        <div className="flex flex-col items-center gap-4">
          {/* Control Panel */}
          <ControlPanel
            isPlaying={isPlaying}
            onPlayToggle={() => setIsPlaying(!isPlaying)}
            isMuted={isMuted}
            onMuteToggle={() => setIsMuted(!isMuted)}
            volume={volume}
            onVolumeChange={setVolume}
            isBreathingActive={isBreathingActive}
            onBreathingToggle={() => setIsBreathingActive(!isBreathingActive)}
            onFullscreen={handleFullscreen}
            scene={currentScene}
          />
        </div>
      </motion.footer>

      {/* Side hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute left-4 top-1/2 -translate-y-1/2 hidden lg:block"
      >
        <div className="glass-light rounded-full p-3 animate-pulse-glow">
          <div className="w-6 h-10 rounded-full border-2 border-foreground/30 relative">
            <motion.div
              className="absolute left-1/2 -translate-x-1/2 w-1 h-2 rounded-full bg-primary"
              animate={{ y: [8, 18, 8] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
