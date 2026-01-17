import { motion } from "framer-motion";
import { Button } from "../ui/Button";
import { Gamepad2, Trophy, Keyboard } from "lucide-react";

interface StartScreenProps {
  onStart: () => void;
  onShowScores: () => void;
}

export function StartScreen({ onStart, onShowScores }: StartScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm z-50 p-4"
    >
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-12"
      >
        <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-blue-700 mb-4 filter drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]">
          SPACE BATTLE
        </h1>
        <p className="text-xl md:text-2xl text-blue-200 tracking-[0.5em] font-light">
          DEFEAT THE ENEMY AI
        </p>
      </motion.div>

      <div className="flex flex-col gap-4 w-full max-w-md">
        <Button onClick={onStart} size="lg" className="w-full group">
          <Gamepad2 className="mr-2 h-6 w-6 group-hover:rotate-12 transition-transform" />
          START MISSION
        </Button>
        
        <Button onClick={onShowScores} variant="secondary" size="lg" className="w-full">
          <Trophy className="mr-2 h-6 w-6 text-yellow-500" />
          HIGH SCORES
        </Button>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-16 grid grid-cols-2 gap-8 text-center text-muted-foreground text-sm font-mono border-t border-white/10 pt-8"
      >
        <div>
          <Keyboard className="w-6 h-6 mx-auto mb-2 text-primary" />
          <p>WASD / ARROWS</p>
          <p className="text-xs opacity-50">TO MOVE</p>
        </div>
        <div>
          <div className="w-16 h-6 border border-primary/50 rounded mx-auto mb-2 flex items-center justify-center text-[10px]">SPACE</div>
          <p>SPACEBAR</p>
          <p className="text-xs opacity-50">TO SHOOT</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
