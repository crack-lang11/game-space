import { motion } from "framer-motion";

interface HealthBarProps {
  current: number;
  max: number;
  label: string;
  color: string;
  isRight?: boolean;
}

export function HealthBar({ current, max, label, color, isRight }: HealthBarProps) {
  const percentage = Math.max(0, (current / max) * 100);

  return (
    <div className={`flex flex-col ${isRight ? 'items-end' : 'items-start'} w-64 max-w-[45vw]`}>
      <span className={`text-xs font-display uppercase tracking-widest mb-2 ${color === 'red' ? 'text-destructive' : 'text-primary'} text-glow`}>
        {label}
      </span>
      <div className="w-full h-4 bg-gray-900/80 rounded-full border border-gray-700/50 relative overflow-hidden backdrop-blur-sm">
        <motion.div
          className="h-full absolute top-0 bottom-0"
          initial={{ width: "100%" }}
          animate={{ width: `${percentage}%` }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          style={{ 
            backgroundColor: color === 'red' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
            right: isRight ? 0 : 'auto',
            left: isRight ? 'auto' : 0,
            boxShadow: `0 0 10px ${color === 'red' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}`
          }}
        />
        {/* Scanline effect on bar */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)] w-full h-full opacity-30" />
      </div>
      <span className="text-xs font-mono mt-1 text-muted-foreground">
        {Math.ceil(current)}/{max}
      </span>
    </div>
  );
}
