import { motion } from 'framer-motion';
import { Trees, Waves, Mountain, Baby, Compass, Droplets, Flower2 } from 'lucide-react';

type SceneType = 'forest' | 'ocean' | 'mountain' | 'kids-beach' | 'teen-meadow' | 'adult-lake' | 'senior-garden';

interface SceneSelectorProps {
  currentScene: SceneType;
  onSceneChange: (scene: SceneType) => void;
}

const scenes: { id: SceneType; name: string; description: string; icon: typeof Trees }[] = [
  {
    id: 'forest',
    name: 'Forest Retreat',
    description: 'Peaceful woodland sanctuary',
    icon: Trees,
  },
  {
    id: 'ocean',
    name: 'Ocean Calm',
    description: 'Tranquil beach sunrise',
    icon: Waves,
  },
  {
    id: 'mountain',
    name: 'Mountain Peak',
    description: 'Majestic alpine sunset',
    icon: Mountain,
  },
  {
    id: 'kids-beach',
    name: 'Kids Beach',
    description: 'Playful seaside adventure',
    icon: Baby,
  },
  {
    id: 'teen-meadow',
    name: 'Teen Meadow',
    description: 'Adventurous hilltop escape',
    icon: Compass,
  },
  {
    id: 'adult-lake',
    name: 'Lake Serenity',
    description: 'Calm lakeside retreat',
    icon: Droplets,
  },
  {
    id: 'senior-garden',
    name: 'Garden Social',
    description: 'Community garden warmth',
    icon: Flower2,
  },
];

export default function SceneSelector({ currentScene, onSceneChange }: SceneSelectorProps) {
  return (
    <div className="flex gap-2 flex-wrap justify-center max-w-4xl">
      {scenes.map((scene, index) => {
        const Icon = scene.icon;
        const isActive = currentScene === scene.id;
        
        return (
          <motion.button
            key={scene.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSceneChange(scene.id)}
            className={`
              relative group p-3 rounded-xl transition-all duration-300
              ${isActive 
                ? 'glass glow-primary' 
                : 'glass-light hover:bg-foreground/10'
              }
            `}
          >
            <div className="flex flex-col items-center gap-1.5 min-w-[70px] sm:min-w-[90px]">
              <div className={`
                p-2 rounded-lg transition-all duration-300
                ${isActive 
                  ? 'bg-primary/20 text-primary' 
                  : 'bg-foreground/5 text-foreground/60 group-hover:text-foreground'
                }
              `}>
                <Icon className="w-5 h-5" />
              </div>
              
              <div className="text-center">
                <p className={`
                  text-xs sm:text-sm font-medium transition-colors
                  ${isActive ? 'text-foreground' : 'text-foreground/70'}
                `}>
                  {scene.name}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5 hidden lg:block">
                  {scene.description}
                </p>
              </div>
            </div>
            
            {/* Active indicator */}
            {isActive && (
              <motion.div
                layoutId="activeScene"
                className="absolute inset-0 rounded-xl border-2 border-primary/50"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
