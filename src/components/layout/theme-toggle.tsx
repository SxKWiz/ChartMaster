'use client';

import { useTheme } from './theme-provider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Sun, Moon } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

export function ThemeToggle() {
  const { theme, setTheme, isThemeLoading } = useTheme();

  if (isThemeLoading) {
    return <Skeleton className="h-6 w-11 rounded-full" />
  }

  return (
    <div className="flex items-center space-x-2">
      <Sun className="h-5 w-5 text-muted-foreground" />
      <Switch
        id="theme-switch"
        checked={theme === 'dark'}
        onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
        aria-label="Toggle dark mode"
      />
      <Moon className="h-5 w-5 text-muted-foreground" />
    </div>
  );
}
