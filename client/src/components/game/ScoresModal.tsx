import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useScores } from "@/hooks/use-scores";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Medal } from "lucide-react";

interface ScoresModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ScoresModal({ open, onOpenChange }: ScoresModalProps) {
  const { data: scores, isLoading } = useScores();

  // Sort scores descending
  const sortedScores = scores?.sort((a, b) => b.score - a.score) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-950 border-slate-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary flex items-center gap-2">
            <Medal className="w-6 h-6 text-yellow-500" />
            TOP AGENTS
          </DialogTitle>
        </DialogHeader>
        
        <div className="mt-4">
          <div className="flex justify-between text-xs text-muted-foreground uppercase font-bold px-4 mb-2">
            <span>Rank</span>
            <span>Agent</span>
            <span>Score</span>
          </div>
          
          <ScrollArea className="h-[300px] w-full rounded-md border border-slate-800 bg-black/20 p-2">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : sortedScores.length === 0 ? (
              <div className="flex h-full items-center justify-center text-muted-foreground italic">
                No records found. Be the first!
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                {sortedScores.map((score, index) => (
                  <div 
                    key={score.id}
                    className={`
                      flex justify-between items-center p-3 rounded 
                      ${index === 0 ? 'bg-yellow-500/10 border border-yellow-500/30' : 'hover:bg-white/5'}
                      transition-colors
                    `}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`
                        font-mono font-bold w-6 text-center
                        ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-amber-700' : 'text-gray-600'}
                      `}>
                        #{index + 1}
                      </span>
                      <span className="font-display tracking-wider text-sm">
                        {score.name}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-primary">
                      {score.score.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
