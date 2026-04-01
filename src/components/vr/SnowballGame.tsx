import { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

interface Target {
  id: number;
  position: THREE.Vector3;
  scale: number;
  hit: boolean;
  respawnTime: number;
}

interface Snowball {
  id: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  createdAt: number;
}

// Floating target component
function FloatingTarget({ 
  position, 
  scale, 
  hit, 
  onHit 
}: { 
  position: THREE.Vector3; 
  scale: number; 
  hit: boolean;
  onHit: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const initialY = useRef(position.y);
  const phase = useRef(Math.random() * Math.PI * 2);
  
  useFrame((state) => {
    if (meshRef.current && !hit) {
      // Gentle floating animation
      meshRef.current.position.y = initialY.current + Math.sin(state.clock.elapsedTime * 1.5 + phase.current) * 0.5;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8 + phase.current) * 0.1;
    }
  });

  if (hit) return null;

  return (
    <mesh 
      ref={meshRef} 
      position={position}
      onClick={onHit}
    >
      {/* Target ring */}
      <torusGeometry args={[scale * 0.8, scale * 0.15, 16, 32]} />
      <meshStandardMaterial 
        color="#ef4444" 
        emissive="#dc2626"
        emissiveIntensity={0.3}
      />
      {/* Inner circle */}
      <mesh>
        <circleGeometry args={[scale * 0.5, 32]} />
        <meshStandardMaterial 
          color="#ffffff" 
          emissive="#fef2f2"
          emissiveIntensity={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Bullseye center */}
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[scale * 0.2, 32]} />
        <meshStandardMaterial 
          color="#ef4444" 
          emissive="#dc2626"
          emissiveIntensity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    </mesh>
  );
}

// Snowball projectile
function SnowballProjectile({ position }: { position: THREE.Vector3 }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshStandardMaterial 
        color="#f0f9ff" 
        emissive="#e0f2fe"
        emissiveIntensity={0.2}
        roughness={0.8}
      />
    </mesh>
  );
}

// Hit effect particles
function HitEffect({ position }: { position: THREE.Vector3 }) {
  const groupRef = useRef<THREE.Group>(null);
  const [opacity, setOpacity] = useState(1);
  
  const particles = useMemo(() => {
    return Array.from({ length: 12 }, () => ({
      offset: new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ),
      scale: Math.random() * 0.1 + 0.05,
    }));
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        child.position.add(particles[i].offset.clone().multiplyScalar(delta * 3));
      });
      setOpacity(prev => Math.max(0, prev - delta * 2));
    }
  });

  if (opacity <= 0) return null;

  return (
    <group ref={groupRef} position={position}>
      {particles.map((p, i) => (
        <mesh key={i} scale={p.scale}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial 
            color="#ffffff" 
            transparent 
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  );
}

// Pain distraction tips that rotate based on session time
const painDistractionTips = [
  { time: 0, tip: "Focus on the floating targets around you", icon: "🎯" },
  { time: 30, tip: "Notice how your attention shifts away from discomfort", icon: "💭" },
  { time: 60, tip: "Cold imagery activates pain-reducing pathways in your brain", icon: "❄️" },
  { time: 90, tip: "Each hit releases a small burst of satisfaction", icon: "✨" },
  { time: 120, tip: "You're doing great! Deep breaths between throws", icon: "🌬️" },
  { time: 180, tip: "Research shows VR distraction can reduce pain by 24-50%", icon: "📊" },
  { time: 240, tip: "The cool blue environment calms your nervous system", icon: "💙" },
  { time: 300, tip: "5 minutes of focused play - excellent progress!", icon: "🏆" },
  { time: 360, tip: "Your brain is rewiring attention away from pain signals", icon: "🧠" },
  { time: 420, tip: "Movement and engagement boost natural pain relief", icon: "⚡" },
  { time: 480, tip: "You've built strong distraction momentum", icon: "🚀" },
  { time: 540, tip: "9 minutes - you're mastering pain distraction!", icon: "🌟" },
  { time: 600, tip: "10 minutes complete - therapeutic milestone reached!", icon: "🎉" },
];

// Session timer component
function SessionTimer({ 
  elapsedSeconds, 
  totalHits 
}: { 
  elapsedSeconds: number; 
  totalHits: number;
}) {
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  
  // Calculate effectiveness based on engagement
  const effectiveness = Math.min(100, Math.round((totalHits / Math.max(1, elapsedSeconds / 10)) * 20 + 40));
  
  return (
    <Html
      position={[-12, 6, -10]}
      center
      style={{
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <div className="bg-black/30 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20 min-w-[140px]">
        <div className="text-xs text-cyan-200 uppercase tracking-wider mb-1">Session Time</div>
        <div className="text-2xl font-mono font-bold text-white">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        <div className="mt-2 pt-2 border-t border-white/10">
          <div className="text-xs text-cyan-200 mb-1">Distraction Level</div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div 
              className="h-2 rounded-full transition-all duration-500"
              style={{ 
                width: `${effectiveness}%`,
                background: effectiveness > 70 
                  ? 'linear-gradient(90deg, #22d3ee, #10b981)' 
                  : effectiveness > 40 
                    ? 'linear-gradient(90deg, #fbbf24, #22d3ee)'
                    : 'linear-gradient(90deg, #ef4444, #fbbf24)'
              }}
            />
          </div>
          <div className="text-xs text-white/70 mt-1 text-right">{effectiveness}%</div>
        </div>
      </div>
    </Html>
  );
}

// Rotating therapeutic tips panel
function TherapeuticTipsPanel({ elapsedSeconds }: { elapsedSeconds: number }) {
  // Find the appropriate tip based on elapsed time
  const currentTip = useMemo(() => {
    let tip = painDistractionTips[0];
    for (const t of painDistractionTips) {
      if (elapsedSeconds >= t.time) {
        tip = t;
      }
    }
    return tip;
  }, [elapsedSeconds]);
  
  return (
    <Html
      position={[12, 6, -10]}
      center
      style={{
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <div className="bg-black/30 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20 max-w-[200px]">
        <div className="text-xs text-cyan-200 uppercase tracking-wider mb-2">Pain Distraction Tip</div>
        <div className="flex items-start gap-2">
          <span className="text-2xl">{currentTip.icon}</span>
          <p className="text-sm text-white/90 leading-relaxed">
            {currentTip.tip}
          </p>
        </div>
      </div>
    </Html>
  );
}

// Score display
function ScoreDisplay({ score, combo, totalHits }: { score: number; combo: number; totalHits: number }) {
  return (
    <Html
      position={[0, 8, -15]}
      center
      style={{
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <div className="text-center">
        <div className="text-4xl font-bold text-white drop-shadow-lg">
          {score}
        </div>
        {combo > 1 && (
          <div className="text-lg text-cyan-300 animate-pulse">
            {combo}x Combo!
          </div>
        )}
        <div className="text-sm text-white/70 mt-1">
          {totalHits} targets hit • Click to throw
        </div>
      </div>
    </Html>
  );
}

// Milestone celebration
function MilestoneCelebration({ show, milestone }: { show: boolean; milestone: string }) {
  if (!show) return null;
  
  return (
    <Html
      position={[0, 3, -12]}
      center
      style={{
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <div className="text-center animate-bounce">
        <div className="bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 backdrop-blur-md rounded-xl px-6 py-4 border border-white/30">
          <div className="text-3xl mb-1">🎉</div>
          <p className="text-white font-semibold text-lg">{milestone}</p>
          <p className="text-cyan-200 text-sm mt-1">Keep going!</p>
        </div>
      </div>
    </Html>
  );
}

export default function SnowballGame() {
  const { camera } = useThree();
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [totalHits, setTotalHits] = useState(0);
  const [lastHitTime, setLastHitTime] = useState(0);
  const [snowballs, setSnowballs] = useState<Snowball[]>([]);
  const [hitEffects, setHitEffects] = useState<{ id: number; position: THREE.Vector3 }[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showMilestone, setShowMilestone] = useState(false);
  const [currentMilestone, setCurrentMilestone] = useState('');
  const nextSnowballId = useRef(0);
  const nextEffectId = useRef(0);
  const startTime = useRef(Date.now());
  const lastMilestone = useRef(0);

  // Session timer effect
  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime.current) / 1000);
      setElapsedSeconds(elapsed);
      
      // Check for time-based milestones
      const milestones = [
        { time: 60, message: "1 Minute of Focus!" },
        { time: 180, message: "3 Minutes - Great Progress!" },
        { time: 300, message: "5 Minutes - Halfway to Therapy Goal!" },
        { time: 600, message: "10 Minutes - Full Session Complete!" },
      ];
      
      for (const m of milestones) {
        if (elapsed >= m.time && lastMilestone.current < m.time) {
          lastMilestone.current = m.time;
          setCurrentMilestone(m.message);
          setShowMilestone(true);
          setTimeout(() => setShowMilestone(false), 4000);
          break;
        }
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Generate initial targets in a hemisphere around the user
  const [targets, setTargets] = useState<Target[]>(() => {
    const initialTargets: Target[] = [];
    for (let i = 0; i < 8; i++) {
      const theta = (i / 8) * Math.PI * 2;
      const phi = Math.PI * 0.3 + Math.random() * Math.PI * 0.3;
      const radius = 12 + Math.random() * 8;
      
      initialTargets.push({
        id: i,
        position: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * radius,
          Math.cos(phi) * radius - 2,
          Math.sin(phi) * Math.sin(theta) * radius
        ),
        scale: 0.6 + Math.random() * 0.4,
        hit: false,
        respawnTime: 0,
      });
    }
    return initialTargets;
  });

  const handleTargetHit = useCallback((targetId: number, position: THREE.Vector3) => {
    const now = Date.now();
    
    // Update combo
    if (now - lastHitTime < 3000) {
      setCombo(prev => prev + 1);
    } else {
      setCombo(1);
    }
    setLastHitTime(now);
    
    // Update score with combo multiplier
    const comboMultiplier = Math.min(combo + 1, 5);
    setScore(prev => prev + 10 * comboMultiplier);
    
    // Track total hits
    setTotalHits(prev => {
      const newTotal = prev + 1;
      // Check for hit-based milestones
      const hitMilestones = [10, 25, 50, 100];
      if (hitMilestones.includes(newTotal)) {
        setCurrentMilestone(`${newTotal} Targets Hit!`);
        setShowMilestone(true);
        setTimeout(() => setShowMilestone(false), 3000);
      }
      return newTotal;
    });
    
    // Add hit effect
    setHitEffects(prev => [...prev, { 
      id: nextEffectId.current++, 
      position: position.clone() 
    }]);
    
    // Mark target as hit
    setTargets(prev => prev.map(t => 
      t.id === targetId ? { ...t, hit: true, respawnTime: now + 2000 } : t
    ));
    
    // Create snowball trajectory
    const direction = position.clone().normalize();
    setSnowballs(prev => [...prev, {
      id: nextSnowballId.current++,
      position: camera.position.clone().add(direction.clone().multiplyScalar(0.5)),
      velocity: direction.multiplyScalar(20),
      createdAt: now,
    }]);
    
    // Respawn target after delay
    setTimeout(() => {
      setTargets(prev => prev.map(t => {
        if (t.id === targetId) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.PI * 0.25 + Math.random() * Math.PI * 0.35;
          const radius = 12 + Math.random() * 8;
          
          return {
            ...t,
            position: new THREE.Vector3(
              Math.sin(phi) * Math.cos(theta) * radius,
              Math.cos(phi) * radius - 2,
              Math.sin(phi) * Math.sin(theta) * radius
            ),
            scale: 0.6 + Math.random() * 0.4,
            hit: false,
          };
        }
        return t;
      }));
    }, 2000);
  }, [camera, combo, lastHitTime]);

  // Update snowball positions
  useFrame((_, delta) => {
    const now = Date.now();
    
    setSnowballs(prev => prev
      .filter(s => now - s.createdAt < 2000)
      .map(s => ({
        ...s,
        position: s.position.clone().add(s.velocity.clone().multiplyScalar(delta)),
        velocity: new THREE.Vector3(
          s.velocity.x,
          s.velocity.y - 9.8 * delta, // gravity
          s.velocity.z
        ),
      }))
    );
    
    // Clean up old hit effects
    setHitEffects(prev => prev.filter((_, i) => i > prev.length - 10));
    
    // Reset combo if too long since last hit
    if (now - lastHitTime > 5000 && combo > 0) {
      setCombo(0);
    }
  });

  return (
    <group>
      {/* Session timer */}
      <SessionTimer elapsedSeconds={elapsedSeconds} totalHits={totalHits} />
      
      {/* Therapeutic tips panel */}
      <TherapeuticTipsPanel elapsedSeconds={elapsedSeconds} />
      
      {/* Score display */}
      <ScoreDisplay score={score} combo={combo} totalHits={totalHits} />
      
      {/* Milestone celebration */}
      <MilestoneCelebration show={showMilestone} milestone={currentMilestone} />
      
      {/* Floating targets */}
      {targets.map(target => (
        <FloatingTarget
          key={target.id}
          position={target.position}
          scale={target.scale}
          hit={target.hit}
          onHit={() => handleTargetHit(target.id, target.position)}
        />
      ))}
      
      {/* Snowballs in flight */}
      {snowballs.map(snowball => (
        <SnowballProjectile key={snowball.id} position={snowball.position} />
      ))}
      
      {/* Hit effects */}
      {hitEffects.map(effect => (
        <HitEffect key={effect.id} position={effect.position} />
      ))}
      
      {/* Additional lighting for targets */}
      <pointLight position={[0, 10, 0]} intensity={0.5} color="#e0f2fe" />
    </group>
  );
}
