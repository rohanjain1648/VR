import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trees, Waves, Mountain, Palmtree, Flower2, Droplets, Sun, Sparkles, Volume2, VolumeX, Snowflake, Fish, Rocket, Heart, Brain, Shield, Info, Flame, CloudLightning, Cloud, Sunrise, Flower, CloudRain, Star, Palmtree as Palm, Shell, BarChart3 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

// Import panorama images for thumbnails
import forestPanorama from '@/assets/forest-panorama.jpg';
import oceanPanorama from '@/assets/ocean-panorama.jpg';
import mountainPanorama from '@/assets/mountain-panorama.jpg';
import kidsBeachPanorama from '@/assets/kids-beach-panorama.jpg';
import teenMeadowPanorama from '@/assets/teen-meadow-panorama.jpg';
import adultLakePanorama from '@/assets/adult-lake-panorama.jpg';
import seniorGardenPanorama from '@/assets/senior-garden-panorama.jpg';
import snowWorldPanorama from '@/assets/snow-world-panorama.jpg';
import oceanExplorationPanorama from '@/assets/ocean-exploration-panorama.jpg';
import spaceJourneyPanorama from '@/assets/space-journey-panorama.jpg';
import fireplacePanorama from '@/assets/fireplace-panorama.jpg';
import thunderstormPanorama from '@/assets/thunderstorm-panorama.jpg';
import waterfallPanorama from '@/assets/waterfall-panorama.jpg';
import cloudsPanorama from '@/assets/clouds-panorama.jpg';
import horizonPanorama from '@/assets/horizon-panorama.jpg';
import zenGardenPanorama from '@/assets/zen-garden-panorama.jpg';
import rainyWindowPanorama from '@/assets/rainy-window-panorama.jpg';
import stargazingPanorama from '@/assets/stargazing-panorama.jpg';
import desertOasisPanorama from '@/assets/desert-oasis-panorama.jpg';

type SceneType = 'forest' | 'ocean' | 'mountain' | 'kids-beach' | 'teen-meadow' | 'adult-lake' | 'senior-garden' | 'snow-world' | 'ocean-exploration' | 'space-journey' | 'fireplace' | 'thunderstorm' | 'waterfall' | 'clouds' | 'horizon' | 'zen-garden' | 'rainy-window' | 'stargazing' | 'desert-oasis';

// Therapeutic benefits data for each scene
const therapeuticBenefits: Record<SceneType, {
  category: string;
  benefits: string[];
  evidence: string;
  bestFor: string[];
}> = {
  forest: {
    category: 'Stress Relief',
    benefits: ['Reduces cortisol levels by 12-16%', 'Lowers blood pressure and heart rate', 'Enhances immune function through virtual "forest bathing"'],
    evidence: 'Based on Shinrin-yoku (forest bathing) research from Japan',
    bestFor: ['Anxiety', 'Work stress', 'General wellness'],
  },
  ocean: {
    category: 'Calming & Focus',
    benefits: ['Induces meditative alpha brain waves', 'Reduces racing thoughts', 'Promotes deep breathing through wave rhythms'],
    evidence: 'Blue Mind research by Dr. Wallace J. Nichols',
    bestFor: ['Insomnia', 'ADHD', 'Anxiety disorders'],
  },
  mountain: {
    category: 'Perspective & Clarity',
    benefits: ['Creates sense of awe reducing ego-focus', 'Promotes mindfulness and present-moment awareness', 'Reduces rumination patterns'],
    evidence: 'Awe research from UC Berkeley',
    bestFor: ['Depression', 'Life transitions', 'Decision making'],
  },
  'kids-beach': {
    category: 'Playful Distraction',
    benefits: ['Redirects attention from pain or worry', 'Activates positive childhood memories', 'Encourages imaginative play'],
    evidence: 'Pediatric distraction therapy studies',
    bestFor: ['Pediatric patients', 'Medical procedures', 'Anxiety in children'],
  },
  'teen-meadow': {
    category: 'Emotional Regulation',
    benefits: ['Provides safe escape from overwhelming emotions', 'Reduces social anxiety', 'Promotes self-reflection'],
    evidence: 'Adolescent mental health intervention research',
    bestFor: ['Teen anxiety', 'School stress', 'Social pressures'],
  },
  'adult-lake': {
    category: 'Deep Relaxation',
    benefits: ['Triggers parasympathetic nervous system', 'Reduces muscle tension', 'Improves sleep quality'],
    evidence: 'Progressive muscle relaxation studies',
    bestFor: ['Chronic stress', 'Burnout', 'Sleep disorders'],
  },
  'senior-garden': {
    category: 'Memory & Connection',
    benefits: ['Stimulates positive reminiscence', 'Reduces loneliness and isolation', 'Maintains cognitive engagement'],
    evidence: 'Horticultural therapy and reminiscence therapy research',
    bestFor: ['Seniors', 'Dementia care', 'Loneliness'],
  },
  'snow-world': {
    category: 'Pain Management',
    benefits: ['Cold imagery activates pain-reducing pathways', 'Reduces perceived pain by up to 50%', 'Provides powerful distraction during procedures'],
    evidence: 'SnowWorld clinical trials for burn victims at Harborview Medical Center',
    bestFor: ['Burn care', 'Wound treatment', 'Chronic pain'],
  },
  'ocean-exploration': {
    category: 'Attention Absorption',
    benefits: ['Cool blue colors reduce pain perception', 'Swimming imagery promotes weightlessness', 'Marine life provides engaging distraction'],
    evidence: 'Aquatic therapy and color psychology research',
    bestFor: ['Physical therapy', 'Chronic pain', 'Anxiety'],
  },
  'space-journey': {
    category: 'Awe & Transcendence',
    benefits: ['Perspective shift reduces suffering', 'Cosmic vastness diminishes personal problems', 'Promotes feelings of interconnectedness'],
    evidence: 'Overview Effect and awe-based intervention studies',
    bestFor: ['Existential distress', 'End-of-life care', 'Severe anxiety'],
  },
  'fireplace': {
    category: 'Comfort & Security',
    benefits: ['Warmth imagery activates safety responses', 'Fire gazing induces meditative state', 'Cozy environment reduces hypervigilance'],
    evidence: 'Biophilic design and evolutionary psychology research',
    bestFor: ['Anxiety', 'PTSD', 'Insomnia'],
  },
  'thunderstorm': {
    category: 'Cathartic Release',
    benefits: ['Storm watching provides emotional catharsis', 'Rain sounds mask intrusive thoughts', 'Thunder provides grounding through intensity'],
    evidence: 'ASMR and sound therapy research',
    bestFor: ['Emotional processing', 'Anger management', 'Sleep disorders'],
  },
  'waterfall': {
    category: 'Renewal & Cleansing',
    benefits: ['Water sounds promote mental clarity', 'Negative ions from waterfalls elevate mood', 'Visual flow induces meditative absorption'],
    evidence: 'Hydrotherapy and nature exposure studies',
    bestFor: ['Depression', 'Mental fatigue', 'Burnout recovery'],
  },
  'clouds': {
    category: 'Lightness & Freedom',
    benefits: ['Creates sensation of floating and weightlessness', 'Promotes letting go of worries', 'Blue sky exposure elevates mood'],
    evidence: 'Sky gazing and color psychology research',
    bestFor: ['Anxiety', 'Feeling stuck', 'Need for perspective'],
  },
  'horizon': {
    category: 'Hope & Possibility',
    benefits: ['Sunset colors reduce stress hormones', 'Infinite vista promotes expansive thinking', 'Golden hour light enhances wellbeing'],
    evidence: 'Light therapy and landscape psychology studies',
    bestFor: ['Depression', 'Goal setting', 'Life transitions'],
  },
  'zen-garden': {
    category: 'Mindfulness & Focus',
    benefits: ['Raked patterns guide attention', 'Koi movement induces calm', 'Cherry blossoms evoke impermanence acceptance'],
    evidence: 'Japanese garden therapy and attention restoration theory',
    bestFor: ['OCD', 'ADHD', 'Mindfulness training'],
  },
  'rainy-window': {
    category: 'Cozy Security',
    benefits: ['Rain sounds mask anxiety triggers', 'Indoor safety reduces hypervigilance', 'Rhythmic patterns induce sleep'],
    evidence: 'ASMR research and sound therapy studies',
    bestFor: ['Insomnia', 'PTSD', 'Sensory grounding'],
  },
  'stargazing': {
    category: 'Wonder & Perspective',
    benefits: ['Cosmic scale reduces personal worries', 'Darkness promotes melatonin release', 'Star-gazing activates awe response'],
    evidence: 'Overview Effect and circadian rhythm research',
    bestFor: ['Existential anxiety', 'Insomnia', 'Rumination'],
  },
  'desert-oasis': {
    category: 'Refuge & Renewal',
    benefits: ['Oasis symbolism promotes hope', 'Warm colors activate comfort response', 'Solitude reduces social exhaustion'],
    evidence: 'Color psychology and restorative environment research',
    bestFor: ['Burnout', 'Introvert recharging', 'Chronic fatigue'],
  },
};

const scenes: { 
  id: SceneType; 
  name: string; 
  description: string; 
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  audioDescription: string;
  thumbnail: string;
}[] = [
  { 
    id: 'forest', 
    name: 'Forest Retreat', 
    description: 'Peaceful woodland with gentle birdsong',
    icon: Trees,
    gradient: 'from-emerald-500/20 to-green-600/20',
    audioDescription: 'Forest birds and gentle breeze',
    thumbnail: forestPanorama
  },
  { 
    id: 'ocean', 
    name: 'Ocean Calm', 
    description: 'Serene beach with rolling waves',
    icon: Waves,
    gradient: 'from-cyan-500/20 to-blue-600/20',
    audioDescription: 'Ocean waves on shore',
    thumbnail: oceanPanorama
  },
  { 
    id: 'mountain', 
    name: 'Mountain Peak', 
    description: 'Majestic heights with crisp air',
    icon: Mountain,
    gradient: 'from-slate-400/20 to-stone-500/20',
    audioDescription: 'Mountain wind and atmosphere',
    thumbnail: mountainPanorama
  },
  { 
    id: 'kids-beach', 
    name: 'Kids Beach', 
    description: 'Playful coastal adventure',
    icon: Palmtree,
    gradient: 'from-yellow-400/20 to-orange-500/20',
    audioDescription: 'Beach waves and seagulls',
    thumbnail: kidsBeachPanorama
  },
  { 
    id: 'teen-meadow', 
    name: 'Teen Meadow', 
    description: 'Hilltop escape with wildflowers',
    icon: Flower2,
    gradient: 'from-pink-400/20 to-purple-500/20',
    audioDescription: 'Meadow birds and gentle wind',
    thumbnail: teenMeadowPanorama
  },
  { 
    id: 'adult-lake', 
    name: 'Lake Serenity', 
    description: 'Tranquil lakeside retreat',
    icon: Droplets,
    gradient: 'from-blue-400/20 to-indigo-500/20',
    audioDescription: 'Calm lake water and nature',
    thumbnail: adultLakePanorama
  },
  { 
    id: 'senior-garden', 
    name: 'Garden Social', 
    description: 'Peaceful garden reminiscence',
    icon: Sun,
    gradient: 'from-amber-400/20 to-yellow-500/20',
    audioDescription: 'Garden birds and peaceful ambiance',
    thumbnail: seniorGardenPanorama
  },
  { 
    id: 'snow-world', 
    name: 'SnowWorld', 
    description: 'Fly through icy canyon with aurora',
    icon: Snowflake,
    gradient: 'from-cyan-300/20 to-blue-400/20',
    audioDescription: 'Cold wind and crystalline sounds',
    thumbnail: snowWorldPanorama
  },
  { 
    id: 'ocean-exploration', 
    name: 'Ocean Exploration', 
    description: 'Swim with dolphins and explore coral',
    icon: Fish,
    gradient: 'from-teal-400/20 to-cyan-500/20',
    audioDescription: 'Underwater ambience and whale songs',
    thumbnail: oceanExplorationPanorama
  },
  { 
    id: 'space-journey', 
    name: 'Space Journey', 
    description: 'Float through cosmos and nebulae',
    icon: Rocket,
    gradient: 'from-violet-500/20 to-purple-600/20',
    audioDescription: 'Cosmic drones and celestial tones',
    thumbnail: spaceJourneyPanorama
  },
  { 
    id: 'fireplace', 
    name: 'Cozy Fireplace', 
    description: 'Warm cabin with crackling fire',
    icon: Flame,
    gradient: 'from-orange-500/20 to-amber-600/20',
    audioDescription: 'Crackling fire and cozy warmth',
    thumbnail: fireplacePanorama
  },
  { 
    id: 'thunderstorm', 
    name: 'Thunderstorm', 
    description: 'Dramatic storm over mountains',
    icon: CloudLightning,
    gradient: 'from-slate-500/20 to-indigo-600/20',
    audioDescription: 'Rolling thunder and rain',
    thumbnail: thunderstormPanorama
  },
  { 
    id: 'waterfall', 
    name: 'Tropical Waterfall', 
    description: 'Lush rainforest cascade',
    icon: Waves,
    gradient: 'from-teal-400/20 to-emerald-500/20',
    audioDescription: 'Cascading water and tropical birds',
    thumbnail: waterfallPanorama
  },
  { 
    id: 'clouds', 
    name: 'Above the Clouds', 
    description: 'Float among fluffy cloudscapes',
    icon: Cloud,
    gradient: 'from-sky-300/20 to-blue-500/20',
    audioDescription: 'Gentle high-altitude wind',
    thumbnail: cloudsPanorama
  },
  { 
    id: 'horizon', 
    name: 'Sunset Horizon', 
    description: 'Golden hour over endless plains',
    icon: Sunrise,
    gradient: 'from-orange-400/20 to-pink-500/20',
    audioDescription: 'Prairie wind and distant birds',
    thumbnail: horizonPanorama
  },
  { 
    id: 'zen-garden', 
    name: 'Zen Garden', 
    description: 'Koi pond and cherry blossoms',
    icon: Flower,
    gradient: 'from-pink-300/20 to-rose-400/20',
    audioDescription: 'Koi pond and wind chimes',
    thumbnail: zenGardenPanorama
  },
  { 
    id: 'rainy-window', 
    name: 'Rainy Window', 
    description: 'Cozy room with rain outside',
    icon: CloudRain,
    gradient: 'from-slate-400/20 to-gray-500/20',
    audioDescription: 'Rain on glass and soft thunder',
    thumbnail: rainyWindowPanorama
  },
  { 
    id: 'stargazing', 
    name: 'Stargazing', 
    description: 'Milky Way and constellations',
    icon: Star,
    gradient: 'from-indigo-500/20 to-purple-600/20',
    audioDescription: 'Crickets and night breeze',
    thumbnail: stargazingPanorama
  },
  { 
    id: 'desert-oasis', 
    name: 'Desert Oasis', 
    description: 'Palm-shaded pool in the dunes',
    icon: Palm,
    gradient: 'from-amber-400/20 to-orange-500/20',
    audioDescription: 'Desert wind and oasis birds',
    thumbnail: desertOasisPanorama
  },
];

export default function SceneSelection() {
  const navigate = useNavigate();
  const [selectedScene, setSelectedScene] = useState<SceneType | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(70);

  const handleSceneSelect = (sceneId: SceneType) => {
    setSelectedScene(sceneId);
  };

  const handleStartExperience = () => {
    if (selectedScene) {
      navigate(`/experience/${selectedScene}?muted=${isMuted}&volume=${volume}`);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-radial from-primary/10 to-transparent rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-radial from-secondary/10 to-transparent rounded-full blur-3xl"
          animate={{
            x: [0, -100, 0],
            y: [0, -50, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center glass">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-light text-foreground mb-2">
            Nutrail<span className="text-primary font-medium">VR</span>
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto mb-3">
            Choose your immersive wellness environment
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/analytics')}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <BarChart3 className="h-4 w-4" />
            View Analytics
          </Button>
        </motion.header>

        {/* Audio Settings Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-4 mb-6 max-w-md mx-auto w-full"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">Audio Settings</span>
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Volume2 className="w-5 h-5 text-primary" />
              )}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-muted-foreground" />
            <Slider
              value={[volume]}
              onValueChange={(val) => setVolume(val[0])}
              max={100}
              min={0}
              step={1}
              className="flex-1"
              disabled={isMuted}
            />
            <span className="text-xs text-muted-foreground w-8 text-right">{volume}%</span>
          </div>
        </motion.div>

        {/* Scene Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 flex-1"
        >
          {scenes.map((scene, index) => {
            const Icon = scene.icon;
            const isSelected = selectedScene === scene.id;
            
            return (
              <motion.button
                key={scene.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSceneSelect(scene.id)}
                className={`
                  group relative glass rounded-2xl p-5 text-left transition-all duration-300 overflow-hidden min-h-[220px]
                  ${isSelected 
                    ? 'ring-2 ring-primary shadow-lg shadow-primary/20' 
                    : 'hover:ring-1 hover:ring-white/20'
                  }
                `}
              >
                {/* Thumbnail Image */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden">
                  <img 
                    src={scene.thumbnail} 
                    alt={scene.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {/* Overlay gradient for readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
                </div>
                
                {/* Content overlay */}
                <div className="relative z-10 h-full flex flex-col justify-end">
                  <div className={`
                    w-10 h-10 rounded-xl flex items-center justify-center mb-3
                    ${isSelected ? 'bg-primary/30 backdrop-blur-sm' : 'bg-white/10 backdrop-blur-sm'}
                  `}>
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-primary' : 'text-white/90'}`} />
                  </div>
                  
                  <h3 className="text-lg font-medium text-white mb-1">{scene.name}</h3>
                  <p className="text-sm text-white/70 mb-2">{scene.description}</p>
                  
                  <div className="flex items-center gap-1.5 text-xs text-white/50">
                    <Volume2 className="w-3 h-3" />
                    <span>{scene.audioDescription}</span>
                  </div>
                </div>

                {/* Selection indicator */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-lg"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1 }}
                      className="w-2.5 h-2.5 rounded-full bg-primary-foreground"
                    />
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 flex justify-center"
        >
          <Button
            size="lg"
            onClick={handleStartExperience}
            disabled={!selectedScene}
            className="px-8 py-6 text-lg rounded-2xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Start Experience
          </Button>
        </motion.div>

        {/* Therapeutic Benefits Panel */}
        <AnimatePresence>
          {selectedScene && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 20, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-6"
            >
              <div className="glass rounded-2xl p-5 max-w-2xl mx-auto">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Therapeutic Benefits</h3>
                    <p className="text-xs text-primary">{therapeuticBenefits[selectedScene].category}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Benefits list */}
                  <div className="space-y-2">
                    {therapeuticBenefits[selectedScene].benefits.map((benefit, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-2"
                      >
                        <Shield className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-foreground/80">{benefit}</span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Evidence & Best For */}
                  <div className="grid sm:grid-cols-2 gap-3 pt-3 border-t border-white/10">
                    <div className="flex items-start gap-2">
                      <Brain className="w-4 h-4 text-violet-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">Evidence Base</p>
                        <p className="text-xs text-foreground/70">{therapeuticBenefits[selectedScene].evidence}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">Best For</p>
                        <div className="flex flex-wrap gap-1">
                          {therapeuticBenefits[selectedScene].bestFor.map((item, i) => (
                            <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-foreground/70">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selected scene preview text */}
        {selectedScene && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-muted-foreground mt-4"
          >
            Selected: {scenes.find(s => s.id === selectedScene)?.name}
          </motion.p>
        )}
      </div>
    </div>
  );
}
