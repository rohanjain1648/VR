import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MousePointer, Wind, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WelcomeOverlayProps {
  isVisible: boolean;
  onStart: () => void;
}

export default function WelcomeOverlay({ isVisible, onStart }: WelcomeOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-background/80 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ delay: 0.2 }}
            className="max-w-lg mx-4 text-center"
          >
            {/* Logo/Icon */}
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 mb-8"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="w-10 h-10 text-primary" />
            </motion.div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl font-light tracking-tight text-foreground mb-4">
              <span className="text-glow">Nutrail</span>
              <span className="text-primary">VR</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Immersive 360° environments designed for mindfulness,
              <br className="hidden sm:block" />
              relaxation, and emotional well-being
            </p>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 mb-10">
              {[
                { icon: Compass, label: "360° Explore" },
                { icon: Wind, label: "Breathing Guide" },
                { icon: MousePointer, label: "Interactive" },
              ].map((feature, i) => (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl glass-light"
                >
                  <feature.icon className="w-6 h-6 text-primary" />
                  <span className="text-sm text-muted-foreground">{feature.label}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA Button */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
              <Button
                onClick={onStart}
                size="lg"
                className="px-8 py-6 text-lg rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground glow-primary transition-all hover:scale-105"
              >
                Begin Your Journey
              </Button>
              <p className="text-xs text-muted-foreground mt-4">
                Click and drag to explore • Use scroll to adjust view
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
