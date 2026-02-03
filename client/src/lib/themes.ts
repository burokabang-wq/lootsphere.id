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
        background: '0 0% 100%',
        foreground: '222.2 84% 4.9%',
        card: '0 0% 100%',
        cardForeground: '222.2 84% 4.9%',
        popover: '0 0% 100%',
        popoverForeground: '222.2 84% 4.9%',
        primary: '221.2 83.2% 53.3%',
        primaryForeground: '210 40% 98%',
        secondary: '210 40% 96.1%',
        secondaryForeground: '222.2 47.4% 11.2%',
        muted: '210 40% 96.1%',
        mutedForeground: '215.4 16.3% 46.9%',
        accent: '210 40% 96.1%',
        accentForeground: '222.2 47.4% 11.2%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '210 40% 98%',
        border: '214.3 31.8% 91.4%',
        input: '214.3 31.8% 91.4%',
        ring: '221.2 83.2% 53.3%',
      },
      dark: {
        background: '222.2 84% 4.9%',
        foreground: '210 40% 98%',
        card: '222.2 84% 4.9%',
        cardForeground: '210 40% 98%',
        popover: '222.2 84% 4.9%',
        popoverForeground: '210 40% 98%',
        primary: '217.2 91.2% 59.8%',
        primaryForeground: '222.2 47.4% 11.2%',
        secondary: '217.2 32.6% 17.5%',
        secondaryForeground: '210 40% 98%',
        muted: '217.2 32.6% 17.5%',
        mutedForeground: '215 20.2% 65.1%',
        accent: '217.2 32.6% 17.5%',
        accentForeground: '210 40% 98%',
        destructive: '0 62.8% 30.6%',
        destructiveForeground: '210 40% 98%',
        border: '217.2 32.6% 17.5%',
        input: '217.2 32.6% 17.5%',
        ring: '224.3 76.3% 48%',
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
        background: '30 40% 98%',
        foreground: '30 10% 15%',
        card: '0 0% 100%',
        cardForeground: '30 10% 15%',
        popover: '0 0% 100%',
        popoverForeground: '30 10% 15%',
        primary: '25 95% 53%',
        primaryForeground: '30 40% 98%',
        secondary: '30 30% 90%',
        secondaryForeground: '30 10% 20%',
        muted: '30 30% 92%',
        mutedForeground: '30 10% 40%',
        accent: '30 50% 88%',
        accentForeground: '30 10% 20%',
        destructive: '0 70% 50%',
        destructiveForeground: '30 40% 98%',
        border: '30 20% 85%',
        input: '30 20% 85%',
        ring: '25 95% 53%',
      },
      dark: {
        background: '30 15% 12%',
        foreground: '30 40% 95%',
        card: '30 15% 15%',
        cardForeground: '30 40% 95%',
        popover: '30 15% 15%',
        popoverForeground: '30 40% 95%',
        primary: '25 90% 58%',
        primaryForeground: '30 15% 12%',
        secondary: '30 20% 22%',
        secondaryForeground: '30 40% 95%',
        muted: '30 20% 22%',
        mutedForeground: '30 20% 65%',
        accent: '30 30% 25%',
        accentForeground: '30 40% 95%',
        destructive: '0 65% 45%',
        destructiveForeground: '30 40% 95%',
        border: '30 20% 25%',
        input: '30 20% 25%',
        ring: '25 90% 58%',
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
        background: '270 100% 98%',
        foreground: '270 100% 10%',
        card: '0 0% 100%',
        cardForeground: '270 100% 10%',
        popover: '0 0% 100%',
        popoverForeground: '270 100% 10%',
        primary: '280 100% 60%',
        primaryForeground: '0 0% 100%',
        secondary: '180 100% 50%',
        secondaryForeground: '270 100% 10%',
        muted: '270 30% 95%',
        mutedForeground: '270 20% 40%',
        accent: '320 100% 60%',
        accentForeground: '0 0% 100%',
        destructive: '0 100% 60%',
        destructiveForeground: '0 0% 100%',
        border: '280 80% 80%',
        input: '280 80% 80%',
        ring: '280 100% 60%',
      },
      dark: {
        background: '270 50% 5%',
        foreground: '280 100% 90%',
        card: '270 40% 8%',
        cardForeground: '280 100% 90%',
        popover: '270 40% 8%',
        popoverForeground: '280 100% 90%',
        primary: '280 100% 65%',
        primaryForeground: '270 50% 5%',
        secondary: '180 100% 55%',
        secondaryForeground: '270 50% 5%',
        muted: '270 30% 15%',
        mutedForeground: '280 50% 70%',
        accent: '320 100% 65%',
        accentForeground: '270 50% 5%',
        destructive: '0 100% 65%',
        destructiveForeground: '270 50% 5%',
        border: '280 50% 20%',
        input: '280 50% 20%',
        ring: '280 100% 65%',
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
        background: '0 0% 100%',
        foreground: '0 0% 0%',
        card: '0 0% 100%',
        cardForeground: '0 0% 0%',
        popover: '0 0% 100%',
        popoverForeground: '0 0% 0%',
        primary: '0 0% 0%',
        primaryForeground: '0 0% 100%',
        secondary: '0 0% 95%',
        secondaryForeground: '0 0% 0%',
        muted: '0 0% 97%',
        mutedForeground: '0 0% 40%',
        accent: '0 0% 95%',
        accentForeground: '0 0% 0%',
        destructive: '0 0% 20%',
        destructiveForeground: '0 0% 100%',
        border: '0 0% 90%',
        input: '0 0% 90%',
        ring: '0 0% 0%',
      },
      dark: {
        background: '0 0% 8%',
        foreground: '0 0% 98%',
        card: '0 0% 10%',
        cardForeground: '0 0% 98%',
        popover: '0 0% 10%',
        popoverForeground: '0 0% 98%',
        primary: '0 0% 98%',
        primaryForeground: '0 0% 8%',
        secondary: '0 0% 15%',
        secondaryForeground: '0 0% 98%',
        muted: '0 0% 15%',
        mutedForeground: '0 0% 65%',
        accent: '0 0% 20%',
        accentForeground: '0 0% 98%',
        destructive: '0 0% 80%',
        destructiveForeground: '0 0% 8%',
        border: '0 0% 20%',
        input: '0 0% 20%',
        ring: '0 0% 98%',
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
        background: '210 100% 97%',
        foreground: '210 50% 10%',
        card: '0 0% 100%',
        cardForeground: '210 50% 10%',
        popover: '0 0% 100%',
        popoverForeground: '210 50% 10%',
        primary: '15 100% 55%',
        primaryForeground: '0 0% 100%',
        secondary: '210 100% 50%',
        secondaryForeground: '0 0% 100%',
        muted: '210 40% 94%',
        mutedForeground: '210 20% 45%',
        accent: '280 80% 60%',
        accentForeground: '0 0% 100%',
        destructive: '0 90% 55%',
        destructiveForeground: '0 0% 100%',
        border: '210 30% 85%',
        input: '210 30% 85%',
        ring: '15 100% 55%',
      },
      dark: {
        background: '210 50% 8%',
        foreground: '210 40% 98%',
        card: '210 45% 11%',
        cardForeground: '210 40% 98%',
        popover: '210 45% 11%',
        popoverForeground: '210 40% 98%',
        primary: '15 100% 60%',
        primaryForeground: '210 50% 8%',
        secondary: '210 100% 55%',
        secondaryForeground: '210 50% 8%',
        muted: '210 35% 18%',
        mutedForeground: '210 25% 70%',
        accent: '280 80% 65%',
        accentForeground: '210 50% 8%',
        destructive: '0 90% 60%',
        destructiveForeground: '210 50% 8%',
        border: '210 35% 20%',
        input: '210 35% 20%',
        ring: '15 100% 60%',
      },
    },
  },
};
