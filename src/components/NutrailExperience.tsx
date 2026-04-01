import { useState, useCallback, useRef, Suspense, useEffect } from 'react';
import { motion } from 'framer-motion';
import VRScene from './VRScene';
import BreathingGuide from './BreathingGuide';
import SceneSelector from './SceneSelector';
import ControlPanel from './ControlPanel';
import WelcomeOverlay from './WelcomeOverlay';
import AmbientParticles from './AmbientParticles';
import AmbientAudio, { getSceneAudioDescription } from './AmbientAudio';
import { Loader2, Volume2 } from 'lucide-react';

type SceneType = 'forest' | 'ocean' | 'mountain' | 'kids-beach' | 'teen-meadow' | 'adult-lake' | 'senior-garden';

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

export default function MindscapeExperience() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [currentScene, setCurrentScene] = useState<SceneType>('forest');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(70);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Mark as loaded after a short delay to ensure hydration
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleStart = useCallback(() => {
    setShowWelcome(false);
    setAudioStarted(true); // Start audio after user interaction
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

  const handleSceneChange = useCallback((scene: SceneType) => {
    setCurrentScene(scene);
  }, []);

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
      {!showWelcome && isPlaying && <AmbientParticles count={20} />}

      {/* Ambient Audio - plays scene-specific sounds */}
      {audioStarted && (
        <AmbientAudio
          scene={currentScene}
          isPlaying={isPlaying}
          isMuted={isMuted}
          volume={volume}
        />
      )}

      {/* Breathing Guide Overlay */}
      <BreathingGuide
        isActive={isBreathingActive && !showWelcome}
        onToggle={() => setIsBreathingActive(!isBreathingActive)}
      />

      {/* Welcome Overlay */}
      <WelcomeOverlay isVisible={showWelcome} onStart={handleStart} />

      {/* UI Controls - only show when not in welcome screen */}
      {!showWelcome && (
        <>
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-0 left-0 right-0 z-10 p-4 sm:p-6"
          >
            <div className="flex items-center justify-between">
              {/* Logo */}
              <motion.div 
                className="flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center glass">
                  <span className="text-lg font-semibold text-primary">M</span>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg font-light text-foreground">
                    Nutrail<span className="text-primary font-medium">VR</span>
                  </h1>
                  <p className="text-xs text-muted-foreground -mt-0.5">Immersive Wellness</p>
                </div>
              </motion.div>

              {/* Scene info badge with audio indicator */}
              <motion.div 
                className="glass-light px-4 py-2 rounded-full flex items-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <span className="text-sm text-foreground/80">
                  {currentScene === 'forest' && '🌲 Forest Retreat'}
                  {currentScene === 'ocean' && '🌊 Ocean Calm'}
                  {currentScene === 'mountain' && '⛰️ Mountain Peak'}
                  {currentScene === 'kids-beach' && '🏖️ Kids Beach'}
                  {currentScene === 'teen-meadow' && '🌿 Teen Meadow'}
                  {currentScene === 'adult-lake' && '💧 Lake Serenity'}
                  {currentScene === 'senior-garden' && '🌻 Garden Social'}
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

          {/* Bottom Controls */}
          <motion.footer
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-6"
          >
            <div className="flex flex-col items-center gap-4">
              {/* Scene Selector */}
              <SceneSelector
                currentScene={currentScene}
                onSceneChange={handleSceneChange}
              />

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
        </>
      )}
    </div>
  );
}