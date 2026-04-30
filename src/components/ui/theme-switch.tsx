import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';

export function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      className={cn(
        "relative w-10 h-10 rounded-full border-2 transition-all duration-500 overflow-hidden",
        theme === 'dark'
          ? "border-primary/30 bg-primary/10 hover:bg-primary/20 hover:border-primary/50"
          : "border-amber-300/50 bg-amber-50 hover:bg-amber-100 hover:border-amber-400/60"
      )}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <Sun className={cn(
        "absolute w-5 h-5 text-amber-500 transition-all duration-500",
        theme === 'dark'
          ? "rotate-90 scale-0 opacity-0"
          : "rotate-0 scale-100 opacity-100"
      )} />
      <Moon className={cn(
        "absolute w-5 h-5 text-primary transition-all duration-500",
        theme === 'dark'
          ? "rotate-0 scale-100 opacity-100"
          : "-rotate-90 scale-0 opacity-0"
      )} />
    </Button>
  );
}