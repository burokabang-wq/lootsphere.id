import { useTheme } from '@/contexts/ThemeContext';
import { themes, ThemeName } from '@/lib/themes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Palette, Sun, Moon } from 'lucide-react';

export function ThemeSwitcher() {
  const { theme, themeName, setTheme, setThemeName } = useTheme();

  const themeIcons: Record<ThemeName, string> = {
    modern: '✨',
    classic: '📜',
    neon: '⚡',
    minimalist: '▫️',
    gaming: '🎮',
  };

  return (
    <div className="flex items-center gap-2">
      {/* Light/Dark Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="h-9 w-9"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </Button>

      {/* Theme Selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Palette className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Pilih Tema</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {Object.entries(themes).map(([key, config]) => (
            <DropdownMenuItem
              key={key}
              onClick={() => setThemeName(key as ThemeName)}
              className={`cursor-pointer ${themeName === key ? 'bg-accent' : ''}`}
            >
              <span className="mr-2 text-lg">{themeIcons[key as ThemeName]}</span>
              <div className="flex flex-col">
                <span className="font-medium">{config.displayName}</span>
                <span className="text-xs text-muted-foreground">{config.description}</span>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
