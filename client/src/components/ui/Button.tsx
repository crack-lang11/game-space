import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "relative overflow-hidden font-display font-bold uppercase tracking-widest transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
          // Base glow/shadows
          "hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
          
          variant === 'primary' && "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_hsl(var(--primary)/0.5)] border border-primary/50",
          variant === 'secondary' && "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-secondary/50",
          variant === 'outline' && "bg-transparent border-2 border-primary text-primary hover:bg-primary/10",
          variant === 'ghost' && "bg-transparent text-primary-foreground hover:bg-primary/10",

          size === 'sm' && "h-8 px-4 text-xs rounded-md",
          size === 'md' && "h-12 px-8 text-sm rounded-lg",
          size === 'lg' && "h-16 px-10 text-lg rounded-xl",

          className
        )}
        {...props}
      >
        <span className="relative z-10">{props.children}</span>
        {variant === 'primary' && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700 ease-in-out" />
        )}
      </button>
    );
  }
);
