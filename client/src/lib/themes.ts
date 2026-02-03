export type ThemeName = 'modern' | 'classic' | 'neon' | 'minimalist' | 'gaming';

export interface ThemeConfig {
  name: ThemeName;
  displayName: string;
  description: string;
  fontFamily: {
    heading: string;
    body: string;
  };
  fontSize: {
    base: string;
    heading: string;
  };
  buttonStyle: {
    radius: string;
    padding: string;
    fontWeight: string;
    transform: string;
  };
  cardStyle: {
    radius: string;
    shadow: string;
    border: string;
  };
  spacing: {
    section: string;
    card: string;
  };
  colors: {
    light: {
      background: string;
      foreground: string;
      card: string;
      cardForeground: string;
      popover: string;
      popoverForeground: string;
      primary: string;
      primaryForeground: string;
      secondary: string;
      secondaryForeground: string;
      muted: string;
      mutedForeground: string;
      accent: string;
      accentForeground: string;
      destructive: string;
      destructiveForeground: string;
      border: string;
      input: string;
      ring: string;
    };
    dark: {
      background: string;
      foreground: string;
      card: string;
      cardForeground: string;
      popover: string;
      popoverForeground: string;
      primary: string;
      primaryForeground: string;
      secondary: string;
      secondaryForeground: string;
      muted: string;
      mutedForeground: string;
      accent: string;
      accentForeground: string;
      destructive: string;
      destructiveForeground: string;
      border: string;
      input: string;
      ring: string;
    };
  };
}

export const themes: Record<ThemeName, ThemeConfig> = {
  modern: {
    name: 'modern',
    displayName: 'Modern',
    description: 'Clean and contemporary design with smooth gradients',
    fontFamily: {
      heading: "'Inter', sans-serif",
      body: "'Inter', sans-serif",
    },
    fontSize: {
      base: '16px',
      heading: '1.25',
    },
    buttonStyle: {
      radius: '0.75rem',
      padding: '0.75rem 1.5rem',
      fontWeight: '600',
      transform: 'none',
    },
    cardStyle: {
      radius: '1rem',
      shadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      border: '1px solid',
    },
    spacing: {
      section: '4rem',
      card: '1.5rem',
    },
    colors: {
      light: {
        background: 'oklch(1 0 0)',
        foreground: 'oklch(0.15 0.01 250)',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0.15 0.01 250)',
        popover: 'oklch(1 0 0)',
        popoverForeground: 'oklch(0.15 0.01 250)',
        primary: 'oklch(0.55 0.22 250)',
        primaryForeground: 'oklch(0.98 0 0)',
        secondary: 'oklch(0.96 0.01 250)',
        secondaryForeground: 'oklch(0.20 0.01 250)',
        muted: 'oklch(0.96 0.01 250)',
        mutedForeground: 'oklch(0.50 0.01 250)',
        accent: 'oklch(0.96 0.01 250)',
        accentForeground: 'oklch(0.20 0.01 250)',
        destructive: 'oklch(0.60 0.22 25)',
        destructiveForeground: 'oklch(0.98 0 0)',
        border: 'oklch(0.91 0.01 250)',
        input: 'oklch(0.91 0.01 250)',
        ring: 'oklch(0.55 0.22 250)',
      },
      dark: {
        background: 'oklch(0.15 0.01 250)',
        foreground: 'oklch(0.98 0 0)',
        card: 'oklch(0.18 0.01 250)',
        cardForeground: 'oklch(0.98 0 0)',
        popover: 'oklch(0.18 0.01 250)',
        popoverForeground: 'oklch(0.98 0 0)',
        primary: 'oklch(0.60 0.25 250)',
        primaryForeground: 'oklch(0.15 0.01 250)',
        secondary: 'oklch(0.22 0.01 250)',
        secondaryForeground: 'oklch(0.98 0 0)',
        muted: 'oklch(0.22 0.01 250)',
        mutedForeground: 'oklch(0.65 0.01 250)',
        accent: 'oklch(0.22 0.01 250)',
        accentForeground: 'oklch(0.98 0 0)',
        destructive: 'oklch(0.45 0.20 25)',
        destructiveForeground: 'oklch(0.98 0 0)',
        border: 'oklch(0.25 0.01 250)',
        input: 'oklch(0.25 0.01 250)',
        ring: 'oklch(0.55 0.22 250)',
      },
    },
  },
  classic: {
    name: 'classic',
    displayName: 'Classic',
    description: 'Traditional elegant design with serif fonts',
    fontFamily: {
      heading: "'Playfair Display', serif",
      body: "'Lora', serif",
    },
    fontSize: {
      base: '17px',
      heading: '1.35',
    },
    buttonStyle: {
      radius: '0.375rem',
      padding: '0.625rem 1.25rem',
      fontWeight: '500',
      transform: 'uppercase',
    },
    cardStyle: {
      radius: '0.5rem',
      shadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
      border: '2px solid',
    },
    spacing: {
      section: '3.5rem',
      card: '1.25rem',
    },
    colors: {
      light: {
        background: 'oklch(0.98 0.01 60)',
        foreground: 'oklch(0.25 0.02 60)',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0.25 0.02 60)',
        popover: 'oklch(1 0 0)',
        popoverForeground: 'oklch(0.25 0.02 60)',
        primary: 'oklch(0.55 0.20 40)',
        primaryForeground: 'oklch(0.98 0.01 60)',
        secondary: 'oklch(0.90 0.02 60)',
        secondaryForeground: 'oklch(0.30 0.02 60)',
        muted: 'oklch(0.92 0.02 60)',
        mutedForeground: 'oklch(0.45 0.02 60)',
        accent: 'oklch(0.88 0.03 60)',
        accentForeground: 'oklch(0.30 0.02 60)',
        destructive: 'oklch(0.55 0.18 25)',
        destructiveForeground: 'oklch(0.98 0.01 60)',
        border: 'oklch(0.85 0.02 60)',
        input: 'oklch(0.85 0.02 60)',
        ring: 'oklch(0.55 0.20 40)',
      },
      dark: {
        background: 'oklch(0.20 0.02 60)',
        foreground: 'oklch(0.95 0.01 60)',
        card: 'oklch(0.23 0.02 60)',
        cardForeground: 'oklch(0.95 0.01 60)',
        popover: 'oklch(0.23 0.02 60)',
        popoverForeground: 'oklch(0.95 0.01 60)',
        primary: 'oklch(0.60 0.20 40)',
        primaryForeground: 'oklch(0.20 0.02 60)',
        secondary: 'oklch(0.28 0.02 60)',
        secondaryForeground: 'oklch(0.95 0.01 60)',
        muted: 'oklch(0.28 0.02 60)',
        mutedForeground: 'oklch(0.65 0.02 60)',
        accent: 'oklch(0.32 0.03 60)',
        accentForeground: 'oklch(0.95 0.01 60)',
        destructive: 'oklch(0.50 0.16 25)',
        destructiveForeground: 'oklch(0.95 0.01 60)',
        border: 'oklch(0.32 0.02 60)',
        input: 'oklch(0.32 0.02 60)',
        ring: 'oklch(0.60 0.20 40)',
      },
    },
  },
  neon: {
    name: 'neon',
    displayName: 'Neon',
    description: 'Vibrant cyberpunk aesthetic with glowing effects',
    fontFamily: {
      heading: "'Orbitron', sans-serif",
      body: "'Rajdhani', sans-serif",
    },
    fontSize: {
      base: '16px',
      heading: '1.3',
    },
    buttonStyle: {
      radius: '0.25rem',
      padding: '0.75rem 2rem',
      fontWeight: '700',
      transform: 'uppercase',
    },
    cardStyle: {
      radius: '0.5rem',
      shadow: '0 0 20px rgb(168 85 247 / 0.4)',
      border: '2px solid',
    },
    spacing: {
      section: '5rem',
      card: '2rem',
    },
    colors: {
      light: {
        background: 'oklch(0.98 0.02 300)',
        foreground: 'oklch(0.20 0.05 300)',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0.20 0.05 300)',
        popover: 'oklch(1 0 0)',
        popoverForeground: 'oklch(0.20 0.05 300)',
        primary: 'oklch(0.65 0.28 300)',
        primaryForeground: 'oklch(1 0 0)',
        secondary: 'oklch(0.70 0.25 180)',
        secondaryForeground: 'oklch(0.20 0.05 300)',
        muted: 'oklch(0.95 0.02 300)',
        mutedForeground: 'oklch(0.45 0.05 300)',
        accent: 'oklch(0.70 0.28 330)',
        accentForeground: 'oklch(1 0 0)',
        destructive: 'oklch(0.65 0.28 25)',
        destructiveForeground: 'oklch(1 0 0)',
        border: 'oklch(0.80 0.15 300)',
        input: 'oklch(0.80 0.15 300)',
        ring: 'oklch(0.65 0.28 300)',
      },
      dark: {
        background: 'oklch(0.12 0.05 300)',
        foreground: 'oklch(0.90 0.05 300)',
        card: 'oklch(0.16 0.05 300)',
        cardForeground: 'oklch(0.90 0.05 300)',
        popover: 'oklch(0.16 0.05 300)',
        popoverForeground: 'oklch(0.90 0.05 300)',
        primary: 'oklch(0.70 0.30 300)',
        primaryForeground: 'oklch(0.12 0.05 300)',
        secondary: 'oklch(0.75 0.28 180)',
        secondaryForeground: 'oklch(0.12 0.05 300)',
        muted: 'oklch(0.22 0.05 300)',
        mutedForeground: 'oklch(0.70 0.08 300)',
        accent: 'oklch(0.75 0.30 330)',
        accentForeground: 'oklch(0.12 0.05 300)',
        destructive: 'oklch(0.70 0.30 25)',
        destructiveForeground: 'oklch(0.12 0.05 300)',
        border: 'oklch(0.28 0.08 300)',
        input: 'oklch(0.28 0.08 300)',
        ring: 'oklch(0.70 0.30 300)',
      },
    },
  },
  minimalist: {
    name: 'minimalist',
    displayName: 'Minimalist',
    description: 'Ultra-clean design with maximum whitespace',
    fontFamily: {
      heading: "'Space Grotesk', sans-serif",
      body: "'DM Sans', sans-serif",
    },
    fontSize: {
      base: '15px',
      heading: '1.2',
    },
    buttonStyle: {
      radius: '0rem',
      padding: '0.5rem 1rem',
      fontWeight: '400',
      transform: 'none',
    },
    cardStyle: {
      radius: '0rem',
      shadow: 'none',
      border: '1px solid',
    },
    spacing: {
      section: '6rem',
      card: '2.5rem',
    },
    colors: {
      light: {
        background: 'oklch(1 0 0)',
        foreground: 'oklch(0 0 0)',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0 0 0)',
        popover: 'oklch(1 0 0)',
        popoverForeground: 'oklch(0 0 0)',
        primary: 'oklch(0 0 0)',
        primaryForeground: 'oklch(1 0 0)',
        secondary: 'oklch(0.95 0 0)',
        secondaryForeground: 'oklch(0 0 0)',
        muted: 'oklch(0.97 0 0)',
        mutedForeground: 'oklch(0.45 0 0)',
        accent: 'oklch(0.95 0 0)',
        accentForeground: 'oklch(0 0 0)',
        destructive: 'oklch(0.30 0 0)',
        destructiveForeground: 'oklch(1 0 0)',
        border: 'oklch(0.90 0 0)',
        input: 'oklch(0.90 0 0)',
        ring: 'oklch(0 0 0)',
      },
      dark: {
        background: 'oklch(0.15 0 0)',
        foreground: 'oklch(0.98 0 0)',
        card: 'oklch(0.18 0 0)',
        cardForeground: 'oklch(0.98 0 0)',
        popover: 'oklch(0.18 0 0)',
        popoverForeground: 'oklch(0.98 0 0)',
        primary: 'oklch(0.98 0 0)',
        primaryForeground: 'oklch(0.15 0 0)',
        secondary: 'oklch(0.22 0 0)',
        secondaryForeground: 'oklch(0.98 0 0)',
        muted: 'oklch(0.22 0 0)',
        mutedForeground: 'oklch(0.65 0 0)',
        accent: 'oklch(0.28 0 0)',
        accentForeground: 'oklch(0.98 0 0)',
        destructive: 'oklch(0.80 0 0)',
        destructiveForeground: 'oklch(0.15 0 0)',
        border: 'oklch(0.28 0 0)',
        input: 'oklch(0.28 0 0)',
        ring: 'oklch(0.98 0 0)',
      },
    },
  },
  gaming: {
    name: 'gaming',
    displayName: 'Gaming',
    description: 'Bold and energetic design for gamers',
    fontFamily: {
      heading: "'Exo 2', sans-serif",
      body: "'Barlow', sans-serif",
    },
    fontSize: {
      base: '16px',
      heading: '1.4',
    },
    buttonStyle: {
      radius: '0.5rem',
      padding: '0.875rem 1.75rem',
      fontWeight: '700',
      transform: 'uppercase',
    },
    cardStyle: {
      radius: '0.75rem',
      shadow: '0 8px 16px -4px rgb(0 0 0 / 0.3)',
      border: '2px solid',
    },
    spacing: {
      section: '4.5rem',
      card: '1.75rem',
    },
    colors: {
      light: {
        background: 'oklch(0.97 0.02 230)',
        foreground: 'oklch(0.20 0.03 230)',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0.20 0.03 230)',
        popover: 'oklch(1 0 0)',
        popoverForeground: 'oklch(0.20 0.03 230)',
        primary: 'oklch(0.60 0.25 30)',
        primaryForeground: 'oklch(1 0 0)',
        secondary: 'oklch(0.60 0.28 230)',
        secondaryForeground: 'oklch(1 0 0)',
        muted: 'oklch(0.94 0.02 230)',
        mutedForeground: 'oklch(0.48 0.03 230)',
        accent: 'oklch(0.65 0.22 300)',
        accentForeground: 'oklch(1 0 0)',
        destructive: 'oklch(0.60 0.25 25)',
        destructiveForeground: 'oklch(1 0 0)',
        border: 'oklch(0.85 0.02 230)',
        input: 'oklch(0.85 0.02 230)',
        ring: 'oklch(0.60 0.25 30)',
      },
      dark: {
        background: 'oklch(0.16 0.03 230)',
        foreground: 'oklch(0.98 0.01 230)',
        card: 'oklch(0.20 0.03 230)',
        cardForeground: 'oklch(0.98 0.01 230)',
        popover: 'oklch(0.20 0.03 230)',
        popoverForeground: 'oklch(0.98 0.01 230)',
        primary: 'oklch(0.65 0.28 30)',
        primaryForeground: 'oklch(0.16 0.03 230)',
        secondary: 'oklch(0.65 0.30 230)',
        secondaryForeground: 'oklch(0.16 0.03 230)',
        muted: 'oklch(0.26 0.03 230)',
        mutedForeground: 'oklch(0.70 0.03 230)',
        accent: 'oklch(0.70 0.25 300)',
        accentForeground: 'oklch(0.16 0.03 230)',
        destructive: 'oklch(0.65 0.28 25)',
        destructiveForeground: 'oklch(0.16 0.03 230)',
        border: 'oklch(0.28 0.03 230)',
        input: 'oklch(0.28 0.03 230)',
        ring: 'oklch(0.65 0.28 30)',
      },
    },
  },
};
