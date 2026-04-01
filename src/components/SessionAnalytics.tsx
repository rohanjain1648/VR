import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, X, Clock, TrendingDown, Star, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type SceneType = string;

interface SessionRecord {
  scene: SceneType;
  startTime: number;
  endTime?: number;
  preStress?: number;
  postStress?: number;
  prePain?: number;
  postPain?: number;
}

interface SessionAnalyticsProps {
  currentScene: SceneType;
  isPlaying: boolean;
}

const STORAGE_KEY = 'nutrialvr_sessions';

function getStoredSessions(): SessionRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function formatDuration(ms: number): string {
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return '<1 min';
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export default function SessionAnalytics({ currentScene, isPlaying }: SessionAnalyticsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sessions, setSessions] = useState<SessionRecord[]>(getStoredSessions);
  const [currentSession, setCurrentSession] = useState<SessionRecord | null>(null);
  const [showRating, setShowRating] = useState(false);
  const [stressRating, setStressRating] = useState(5);
  const [painRating, setPainRating] = useState(5);
  const [ratingPhase, setRatingPhase] = useState<'pre' | 'post'>('pre');

  // Start tracking session
  useEffect(() => {
    if (isPlaying && !currentSession) {
      const session: SessionRecord = {
        scene: currentScene,
        startTime: Date.now(),
      };
      setCurrentSession(session);
      setRatingPhase('pre');
      setShowRating(true);
    }
  }, [isPlaying, currentScene]);

  // Save when session ends
  useEffect(() => {
    if (!isPlaying && currentSession) {
      const completed = { ...currentSession, endTime: Date.now() };
      setCurrentSession(completed);
      setRatingPhase('post');
      setShowRating(true);
    }
  }, [isPlaying]);

  const submitRating = useCallback(() => {
    if (ratingPhase === 'pre' && currentSession) {
      setCurrentSession(prev => prev ? { ...prev, preStress: stressRating, prePain: painRating } : null);
      setShowRating(false);
    } else if (ratingPhase === 'post' && currentSession) {
      const finalSession = {
        ...currentSession,
        endTime: currentSession.endTime || Date.now(),
        postStress: stressRating,
        postPain: painRating,
      };
      const updated = [...sessions, finalSession];
      setSessions(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setCurrentSession(null);
      setShowRating(false);
    }
    setStressRating(5);
    setPainRating(5);
  }, [ratingPhase, currentSession, sessions, stressRating, painRating]);

  // Calculate analytics
  const totalSessions = sessions.length;
  const totalTime = sessions.reduce((acc, s) => acc + ((s.endTime || Date.now()) - s.startTime), 0);
  const avgStressReduction = sessions.filter(s => s.preStress && s.postStress).reduce((acc, s) => {
    return acc + ((s.preStress! - s.postStress!) / s.preStress!) * 100;
  }, 0) / Math.max(sessions.filter(s => s.preStress && s.postStress).length, 1);

  const sceneCounts = sessions.reduce((acc, s) => {
    acc[s.scene] = (acc[s.scene] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const favoriteScene = Object.entries(sceneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None yet';

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            className={`h-10 w-10 rounded-lg transition-all ${
              isOpen ? 'bg-primary/20 text-primary' : 'hover:bg-secondary/50'
            }`}
          >
            <BarChart3 className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Session Analytics</TooltipContent>
      </Tooltip>

      {/* Rating overlay */}
      <AnimatePresence>
        {showRating && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-background/60 backdrop-blur-sm"
          >
            <div className="glass rounded-2xl p-6 w-80 text-center">
              <h3 className="text-lg font-semibold text-foreground mb-1">
                {ratingPhase === 'pre' ? 'Before Your Session' : 'After Your Session'}
              </h3>
              <p className="text-xs text-muted-foreground mb-5">
                {ratingPhase === 'pre' ? 'How are you feeling right now?' : 'How do you feel after the session?'}
              </p>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-sm text-foreground/80 block mb-2">Stress Level: {stressRating}/10</label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={stressRating}
                    onChange={e => setStressRating(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Calm</span><span>Very stressed</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-foreground/80 block mb-2">Pain Level: {painRating}/10</label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={painRating}
                    onChange={e => setPainRating(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>No pain</span><span>Severe</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setShowRating(false)} className="flex-1">Skip</Button>
                <Button onClick={submitRating} className="flex-1">Submit</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analytics panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 glass rounded-2xl p-4 w-80 sm:w-96"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">📊 Session Analytics</h3>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsOpen(false)}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-muted/30 rounded-xl p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Play className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[11px] text-muted-foreground">Sessions</span>
                </div>
                <p className="text-lg font-bold text-foreground">{totalSessions}</p>
              </div>
              <div className="bg-muted/30 rounded-xl p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Clock className="h-3.5 w-3.5 text-secondary" />
                  <span className="text-[11px] text-muted-foreground">Total Time</span>
                </div>
                <p className="text-lg font-bold text-foreground">{formatDuration(totalTime)}</p>
              </div>
              <div className="bg-muted/30 rounded-xl p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <TrendingDown className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[11px] text-muted-foreground">Avg Stress ↓</span>
                </div>
                <p className="text-lg font-bold text-foreground">
                  {totalSessions > 0 ? `${Math.round(avgStressReduction)}%` : '—'}
                </p>
              </div>
              <div className="bg-muted/30 rounded-xl p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Star className="h-3.5 w-3.5 text-accent" />
                  <span className="text-[11px] text-muted-foreground">Favorite</span>
                </div>
                <p className="text-sm font-bold text-foreground truncate">{favoriteScene}</p>
              </div>
            </div>

            {sessions.length > 0 && (
              <div>
                <h4 className="text-xs text-muted-foreground mb-2">Recent Sessions</h4>
                <div className="space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
                  {sessions.slice(-5).reverse().map((s, i) => (
                    <div key={i} className="flex items-center justify-between bg-muted/20 rounded-lg px-3 py-2 text-xs">
                      <span className="text-foreground/80">{s.scene}</span>
                      <span className="text-muted-foreground">{formatDuration((s.endTime || Date.now()) - s.startTime)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sessions.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">
                Complete a session to see your analytics here ✨
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
