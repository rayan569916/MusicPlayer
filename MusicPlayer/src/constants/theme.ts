export type ThemeMode =
  | "light"
  | "dark";

export interface AppTheme {
  mode: ThemeMode;

  colors: {
    background: string;
    surface: string;
    surfaceSecondary: string;

    text: string;
    textSecondary: string;
    textMuted: string;

    border: string;

    primary: string;
    primaryLight: string;

    icon: string;
    iconActive: string;

    success: string;
    warning: string;
    error: string;
  };

  glass: {
    background: string;
    border: string;
    highlight: string;
    glow: string;
  };
}


export const themes: Record<
  ThemeMode,
  AppTheme
> = {

  dark: {
    mode: "dark",

    colors: {
      background: "#080612",
      surface: "#110D1C",
      surfaceSecondary: "#181225",

      text: "#FFFFFF",
      textSecondary: "#C4C0CC",
      textMuted: "#85808F",

      border:
        "rgba(255,255,255,0.10)",

      primary: "#8B5CF6",
      primaryLight: "#A78BFA",

      icon:
        "rgba(245,245,250,0.82)",

      iconActive: "#11140A",

      success: "#22C55E",
      warning: "#F59E0B",
      error: "#EF4444",
    },

    glass: {
      background:
        "rgba(12,10,20,0.68)",

      border:
        "rgba(255,255,255,0.16)",

      highlight:
        "rgba(255,255,255,0.08)",

      glow:
        "rgba(139,92,246,0.15)",
    },
  },


  light: {
    mode: "light",

    colors: {
      background: "#F7F7FB",
      surface: "#FFFFFF",
      surfaceSecondary: "#F1F1F6",

      text: "#17151D",
      textSecondary: "#6B6875",
      textMuted: "#9A97A3",

      border:
        "rgba(0,0,0,0.08)",

      primary: "#7C3AED",
      primaryLight: "#A78BFA",

      icon:
        "rgba(55,48,65,0.72)",

      iconActive: "#11140A",

      success: "#16A34A",
      warning: "#D97706",
      error: "#DC2626",
    },

    glass: {
      background:
        "rgba(255,255,255,0.68)",

      border:
        "rgba(124,58,237,0.14)",

      highlight:
        "rgba(255,255,255,0.85)",

      glow:
        "rgba(124,58,237,0.10)",
    },
  },
};