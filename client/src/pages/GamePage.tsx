import { useEffect, useRef, useState } from "react";
import { GameEngine, GameState } from "@/lib/game-engine";
import { HealthBar } from "@/components/game/HealthBar";
import { StartScreen } from "@/components/game/StartScreen";
import { GameOverScreen } from "@/components/game/GameOverScreen";
import { ScoresModal } from "@/components/game/ScoresModal";
import { initAudio, playSound } from "@/lib/audio";

export default function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [view, setView] = useState<'START' | 'GAME' | 'RESULT'>('START');
  const [result, setResult] = useState<'VICTORY' | 'DEFEAT'>('DEFEAT');
  const [scoresOpen, setScoresOpen] = useState(false);
  const [finalStats, setFinalStats] = useState({ health: 0, level: 0 });

  useEffect(() => {
    if (!canvasRef.current) return;
    
    // Initialize Engine
    engineRef.current = new GameEngine(
      canvasRef.current,
      (state) => setGameState(state),
      (res, stats) => {
        setResult(res);
        setFinalStats(stats);
        setView('RESULT');
      }
    );

    // Initial resize trigger
    engineRef.current.resize();

    return () => {
      engineRef.current?.stop();
    };
  }, []);

  const handleStartGame = () => {
    initAudio();
    playSound('start');
    setView('GAME');
    engineRef.current?.start();
  };

  const handleRestart = () => {
    setView('GAME');
    engineRef.current?.start();
  };

  const handleBackToMenu = () => {
    setView('START');
    engineRef.current?.stop();
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black select-none">
      {/* Scanlines Effect */}
      <div className="absolute inset-0 pointer-events-none z-40 scanline opacity-20" />
      
      {/* HUD (Only visible in game) */}
      {view === 'GAME' && gameState && (
        <div className="absolute top-0 left-0 w-full p-4 md:p-8 flex justify-between items-start z-30 pointer-events-none">
          <HealthBar 
            current={gameState.player.health} 
            max={gameState.player.maxHealth} 
            label="Player System" 
            color="blue" 
          />
          
          {/* Level Indicator - Center */}
          <div className="hidden md:flex flex-col items-center">
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Level</span>
            <span className="text-2xl font-black text-yellow-500 font-display">{gameState.ai.level}</span>
          </div>

          <HealthBar 
            current={gameState.ai.health} 
            max={gameState.ai.maxHealth} 
            label="Enemy AI" 
            color="red" 
            isRight 
          />
        </div>
      )}

      {/* Main Game Canvas */}
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full touch-none"
      />

      {/* Mobile Controls */}
      {view === 'GAME' && (
        <div className="absolute inset-0 pointer-events-none z-30 flex items-end justify-between p-8 md:hidden">
          {/* Joystick Area */}
          <div 
            className="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center pointer-events-auto active:bg-white/10 transition-colors"
            onTouchMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const touch = e.touches[0];
              const centerX = rect.left + rect.width / 2;
              const centerY = rect.top + rect.height / 2;
              const dx = (touch.clientX - centerX) / (rect.width / 2);
              const dy = (touch.clientY - centerY) / (rect.height / 2);
              const dist = Math.sqrt(dx * dx + dy * dy);
              const finalDx = dist > 1 ? dx / dist : dx;
              const finalDy = dist > 1 ? dy / dist : dy;
              
              if (engineRef.current) {
                engineRef.current.state.mobileInput.moveX = finalDx;
                engineRef.current.state.mobileInput.moveY = finalDy;
              }
            }}
            onTouchEnd={() => {
              if (engineRef.current) {
                engineRef.current.state.mobileInput.moveX = 0;
                engineRef.current.state.mobileInput.moveY = 0;
              }
            }}
          >
            <div className="w-12 h-12 rounded-full bg-primary/50 blur-sm" />
          </div>

          {/* Shoot Button */}
          <div 
            className="w-20 h-20 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center pointer-events-auto active:bg-red-500/40 transition-colors"
            onTouchStart={() => {
              if (engineRef.current) engineRef.current.state.mobileInput.isShooting = true;
            }}
            onTouchEnd={() => {
              if (engineRef.current) engineRef.current.state.mobileInput.isShooting = false;
            }}
          >
            <span className="text-white font-bold text-xs uppercase tracking-tighter">FIRE</span>
          </div>
        </div>
      )}

      {/* Overlays */}
      {view === 'START' && (
        <StartScreen 
          onStart={handleStartGame} 
          onShowScores={() => setScoresOpen(true)} 
        />
      )}

      {view === 'RESULT' && (
        <GameOverScreen 
          result={result} 
          stats={finalStats}
          onRestart={handleRestart}
          onHome={handleBackToMenu}
        />
      )}

      {/* Modals */}
      <ScoresModal open={scoresOpen} onOpenChange={setScoresOpen} />
    </div>
  );
}
