import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../ui/Button";
import { useSubmitScore } from "@/hooks/use-scores";
import { RotateCcw, Home, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GameOverScreenProps {
  result: 'VICTORY' | 'DEFEAT';
  stats: { health: number, level: number };
  onRestart: () => void;
  onHome: () => void;
}

export function GameOverScreen({ result, stats, onRestart, onHome }: GameOverScreenProps) {
  const [name, setName] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const submitScore = useSubmitScore();
  const { toast } = useToast();

  const score = result === 'VICTORY' ? (stats.health * 10) + (stats.level * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await submitScore.mutateAsync({ name, score });
      setHasSubmitted(true);
      toast({
        title: "Score Submitted!",
        description: `Rank uploaded for agent ${name}.`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to submit score.",
        variant: "destructive",
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md z-50 p-4"
    >
      <div className={`
        relative w-full max-w-lg p-8 rounded-2xl border-2 
        ${result === 'VICTORY' ? 'border-primary bg-blue-950/30' : 'border-destructive bg-red-950/30'}
        shadow-2xl overflow-hidden
      `}>
        {/* Glow effect */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-${result === 'VICTORY' ? 'blue' : 'red'}-500 blur-lg`} />

        <h2 className={`text-5xl font-black text-center mb-2 ${result === 'VICTORY' ? 'text-primary' : 'text-destructive'}`}>
          {result}
        </h2>
        
        <p className="text-center text-muted-foreground font-mono mb-8 italic">
          {result === 'VICTORY' ? "Mission Accomplished. Sector Secure." : "Signal Lost. Ship Destroyed."}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-black/40 p-4 rounded-lg text-center border border-white/5">
            <div className="text-xs text-muted-foreground uppercase">Remaining Health</div>
            <div className="text-2xl font-bold font-mono text-green-400">{stats.health}</div>
          </div>
          <div className="bg-black/40 p-4 rounded-lg text-center border border-white/5">
            <div className="text-xs text-muted-foreground uppercase">Level Reached</div>
            <div className="text-2xl font-bold font-mono text-yellow-400">{stats.level}</div>
          </div>
        </div>

        {result === 'VICTORY' && !hasSubmitted && (
          <form onSubmit={handleSubmit} className="mb-8 p-4 bg-primary/5 rounded-lg border border-primary/20">
            <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
              <TrophyIcon className="w-5 h-5" />
              Final Score: <span className="text-white">{score}</span>
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="ENTER AGENT NAME"
                maxLength={10}
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                className="flex-1 bg-black/50 border border-primary/30 rounded px-4 py-2 font-mono text-white placeholder:text-gray-600 focus:outline-none focus:border-primary"
                autoFocus
              />
              <Button type="submit" disabled={!name || submitScore.isPending} size="sm">
                <Save className="w-4 h-4 mr-2" />
                SAVE
              </Button>
            </div>
          </form>
        )}

        <div className="flex gap-4">
          <Button onClick={onRestart} className="flex-1">
            <RotateCcw className="mr-2 w-4 h-4" /> RESTART
          </Button>
          <Button onClick={onHome} variant="outline" className="flex-1">
            <Home className="mr-2 w-4 h-4" /> MENU
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function TrophyIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
