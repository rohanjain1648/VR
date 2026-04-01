import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Wind,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import SoundscapeMixer from './SoundscapeMixer';

interface ControlPanelProps {
  isPlaying: boolean;
  onPlayToggle: () => void;
  isMuted: boolean;
  onMuteToggle: () => void;
  volume: number;
  onVolumeChange: (value: number) => void;
  isBreathingActive: boolean;
  onBreathingToggle: () => void;
  onFullscreen: () => void;
  scene?: string;
}

export default function ControlPanel({
  isPlaying,
  onPlayToggle,
  isMuted,
  onMuteToggle,
  volume,
  onVolumeChange,
  isBreathingActive,
  onBreathingToggle,
  onFullscreen,
  scene,
}: ControlPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass rounded-2xl p-4 flex items-center gap-4"
    >
      {/* Play/Pause */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={onPlayToggle}
            className="h-12 w-12 rounded-xl hover:bg-primary/20 hover:text-primary transition-all"
          >
            {isPlaying ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6 ml-0.5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isPlaying ? 'Pause ambient effects' : 'Play ambient effects'}
        </TooltipContent>
      </Tooltip>

      {/* Divider */}
      <div className="w-px h-8 bg-border" />

      {/* Volume controls */}
      <div className="flex items-center gap-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onMuteToggle}
              className="h-10 w-10 rounded-lg hover:bg-secondary/50 transition-all"
            >
              {isMuted ? (
                <VolumeX className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Volume2 className="h-5 w-5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isMuted ? 'Unmute' : 'Mute'}
          </TooltipContent>
        </Tooltip>
        
        <div className="w-24 hidden sm:block">
          <Slider
            value={[isMuted ? 0 : volume]}
            onValueChange={(v) => onVolumeChange(v[0])}
            max={100}
            step={1}
            className="cursor-pointer"
          />
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-border" />

      {/* Breathing Guide */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={onBreathingToggle}
            className={`
              h-10 w-10 rounded-lg transition-all
              ${isBreathingActive 
                ? 'bg-primary/20 text-primary animate-pulse-glow' 
                : 'hover:bg-secondary/50'
              }
            `}
          >
            <Wind className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isBreathingActive ? 'Hide breathing guide' : 'Show breathing guide'}
        </TooltipContent>
      </Tooltip>

      {/* Soundscape Mixer */}
      <SoundscapeMixer globalVolume={volume} isMuted={isMuted} />

      {/* Fullscreen */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={onFullscreen}
            className="h-10 w-10 rounded-lg hover:bg-secondary/50 transition-all"
          >
            <Maximize className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Enter fullscreen
        </TooltipContent>
      </Tooltip>

      {/* Info indicator */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-muted-foreground">
            <Eye className="h-4 w-4" />
            <span className="text-xs hidden sm:inline">Drag to explore</span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>Click and drag to look around</p>
          <p className="text-muted-foreground text-xs">Scroll to adjust view</p>
        </TooltipContent>
      </Tooltip>
    </motion.div>
  );
}