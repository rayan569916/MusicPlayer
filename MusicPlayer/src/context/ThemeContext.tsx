import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  themes,
  ThemeMode,
  AppTheme,
} from "@/constants/theme";

interface ThemeContextType {
  mode: ThemeMode;
  theme: AppTheme;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<
  ThemeContextType | undefined
>(undefined);

const THEME_STORAGE_KEY = "@music_player_theme";

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    let mounted = true;

    const loadTheme = async () => {
      try {
        const savedTheme =
          await AsyncStorage.getItem(
            THEME_STORAGE_KEY
          );

        if (
          savedTheme === "light" ||
          savedTheme === "dark"
        ) {
          if (mounted) setMode(savedTheme);
        }
      } catch (error) {
        console.log(
          "Failed to load theme:",
          error
        );
      }
    };

    loadTheme();

    return () => {
      mounted = false;
    };
  }, []);

  const setThemeMode = async (
    newMode: ThemeMode
  ) => {
    setMode(newMode);

    try {
      await AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        newMode
      );
    } catch (error) {
      console.log(
        "Failed to save theme:",
        error
      );
    }
  };

  const toggleTheme = () => {
    setThemeMode(
      mode === "dark"
        ? "light"
        : "dark"
    );
  };

  const theme = useMemo(
    () => themes[mode],
    [mode]
  );

  return (
    <ThemeContext.Provider
      value={{
        mode,
        theme,
        setThemeMode,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(
    ThemeContext
  );

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
}