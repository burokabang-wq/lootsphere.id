import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeName, themes } from '@/lib/themes';
import { trpc } from '@/lib/trpc';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  themeName: ThemeName;
  setTheme: (theme: Theme) => void;
  setThemeName: (name: ThemeName) => void;
  toggleTheme?: () => void;
  switchable: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  switchable?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = 'dark',
  switchable = true,
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (switchable) {
      const stored = localStorage.getItem('theme');
      return (stored as Theme) || defaultTheme;
    }
    return defaultTheme;
  });

  // Load theme from database
  const { data: themeData } = trpc.settings.getByKey.useQuery({ key: 'theme' });
  
  const [themeName, setThemeName] = useState<ThemeName>(() => {
    const stored = localStorage.getItem('themeName') as ThemeName;
    return stored || 'modern';
  });
  
  // Update theme when database value changes
  useEffect(() => {
    if (themeData?.value) {
      const dbTheme = themeData.value as ThemeName;
      setThemeName(dbTheme);
      localStorage.setItem('themeName', dbTheme);
    }
  }, [themeData]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    
    if (switchable) {
      localStorage.setItem('theme', theme);
    }
  }, [theme, switchable]);

  useEffect(() => {
    const root = window.document.documentElement;
    const config = themes[themeName];
    
    // Apply theme-specific CSS variables
    const colors = theme === 'dark' ? config.colors.dark : config.colors.light;
    
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });

    // Apply typography
    root.style.setProperty('--font-heading', config.fontFamily.heading);
    root.style.setProperty('--font-body', config.fontFamily.body);
    root.style.setProperty('--font-size-base', config.fontSize.base);
    root.style.setProperty('--font-size-heading-scale', config.fontSize.heading);

    // Apply button styles
    root.style.setProperty('--button-radius', config.buttonStyle.radius);
    root.style.setProperty('--button-padding', config.buttonStyle.padding);
    root.style.setProperty('--button-font-weight', config.buttonStyle.fontWeight);
    root.style.setProperty('--button-transform', config.buttonStyle.transform);

    // Apply card styles
    root.style.setProperty('--card-radius', config.cardStyle.radius);
    root.style.setProperty('--card-shadow', config.cardStyle.shadow);
    root.style.setProperty('--card-border', config.cardStyle.border);

    // Apply spacing
    root.style.setProperty('--spacing-section', config.spacing.section);
    root.style.setProperty('--spacing-card', config.spacing.card);

    localStorage.setItem('themeName', themeName);
  }, [themeName, theme]);

  const toggleTheme = switchable
    ? () => {
        setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
      }
    : undefined;

  return (
    <ThemeContext.Provider value={{ theme, themeName, setTheme, setThemeName, toggleTheme, switchable }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
