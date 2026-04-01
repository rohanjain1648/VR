import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BreathingGuideProps {
  isActive: boolean;
  onToggle: () => void;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

const phaseConfig: Record<BreathPhase, { duration: number; label: string; instruction: string }> = {
  inhale: { duration: 4000, label: 'Breathe In', instruction: 'Slowly fill your lungs' },
  hold: { duration: 4000, label: 'Hold', instruction: 'Keep the air inside' },
  exhale: { duration: 6000, label: 'Breathe Out', instruction: 'Release slowly' },
  rest: { duration: 2000, label: 'Rest', instruction: 'Prepare for next breath' },
};

const phaseSequence: BreathPhase[] = ['inhale', 'hold', 'exhale', 'rest'];

export default function BreathingGuide({ isActive, onToggle }: BreathingGuideProps) {
  const [currentPhase, setCurrentPhase] = useState<BreathPhase>('inhale');
  const [progress, setProgress] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);

  const getNextPhase = useCallback((current: BreathPhase): BreathPhase => {
    const currentIndex = phaseSequence.indexOf(current);
    const nextIndex = (currentIndex + 1) % phaseSequence.length;
    return phaseSequence[nextIndex];
  }, []);

  useEffect(() => {
    if (!isActive) {
      setProgress(0);
      return;
    }

    const config = phaseConfig[currentPhase];
    const startTime = Date.now();
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min(elapsed / config.duration, 1);
      setProgress(newProgress);
      
      if (newProgress >= 1) {
        const nextPhase = getNextPhase(currentPhase);
        setCurrentPhase(nextPhase);
        setProgress(0);
        
        if (nextPhase === 'inhale') {
          setCycleCount((prev) => prev + 1);
        }
      }
    }, 16);

    return () => clearInterval(interval);
  }, [isActive, currentPhase, getNextPhase]);

  const getPhaseColor = (phase: BreathPhase) => {
    switch (phase) {
      case 'inhale':
        return 'hsl(165, 60%, 45%)';
      case 'hold':
        return 'hsl(200, 65%, 45%)';
      case 'exhale':
        return 'hsl(270, 40%, 50%)';
      case 'rest':
        return 'hsl(32, 90%, 55%)';
    }
  };

  const getCircleScale = () => {
    switch (currentPhase) {
      case 'inhale':
        return 1 + progress * 0.4;
      case 'hold':
        return 1.4;
      case 'exhale':
        return 1.4 - progress * 0.4;
      case 'rest':
        return 1;
    }
  };

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed inset-0 flex items-center justify-center pointer-events-none z-20"
        >
          <div className="relative">
            {/* Outer glow rings */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-full"
                style={{
                  border: `2px solid ${getPhaseColor(currentPhase)}`,
                  opacity: 0.2 - i * 0.05,
                }}
                animate={{
                  scale: getCircleScale() + i * 0.15,
                }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            ))}
            
            {/* Main breathing circle */}
            <motion.div
              className="relative w-48 h-48 rounded-full flex flex-col items-center justify-center"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${getPhaseColor(currentPhase)}40, ${getPhaseColor(currentPhase)}10)`,
                boxShadow: `0 0 60px ${getPhaseColor(currentPhase)}40, inset 0 0 40px ${getPhaseColor(currentPhase)}20`,
                border: `2px solid ${getPhaseColor(currentPhase)}60`,
              }}
              animate={{
                scale: getCircleScale(),
              }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {/* Phase label */}
              <motion.span
                key={currentPhase}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-light tracking-wide text-foreground"
              >
                {phaseConfig[currentPhase].label}
              </motion.span>
              
              {/* Instruction */}
              <motion.span
                key={`${currentPhase}-inst`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                className="text-sm text-muted-foreground mt-2 text-center px-4"
              >
                {phaseConfig[currentPhase].instruction}
              </motion.span>
              
              {/* Progress indicator */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                <div className="w-16 h-1 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: getPhaseColor(currentPhase) }}
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ duration: 0.1, ease: 'linear' }}
                  />
                </div>
              </div>
            </motion.div>
            
            {/* Cycle counter */}
            <motion.div
              className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
            >
              <span className="text-sm text-muted-foreground">
                Cycle {cycleCount + 1}
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}