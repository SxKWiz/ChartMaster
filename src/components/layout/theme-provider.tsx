"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getThemePreference, saveThemePreference } from '@/services/settings';

type Theme = "dark" | "light";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isThemeLoading: boolean;
};

const initialState: ThemeProviderState = {
  theme: "dark",
  setTheme: () => null,
  isThemeLoading: true,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  ...props
}: ThemeProviderProps) {
  const [theme, rawSetTheme] = useState<Theme>(defaultTheme);
  const [isThemeLoading, setIsThemeLoading] = useState(true);
  const { user } = useAuth();

  // Load theme on user change
  useEffect(() => {
    const loadTheme = async () => {
      setIsThemeLoading(true);
      if (user) {
        try {
          const savedTheme = await getThemePreference(user.uid);
          if (savedTheme) {
            rawSetTheme(savedTheme);
          } else {
            // If no theme in DB, use local storage or default
            const storedTheme = localStorage.getItem("theme") as Theme;
            rawSetTheme(storedTheme || defaultTheme);
          }
        } catch (error) {
          console.error("Failed to fetch theme preference:", error);
          const storedTheme = localStorage.getItem("theme") as Theme;
          rawSetTheme(storedTheme || defaultTheme);
        }
      } else {
        // No user, use local storage
        const storedTheme = localStorage.getItem("theme") as Theme;
        rawSetTheme(storedTheme || defaultTheme);
      }
      setIsThemeLoading(false);
    };
    loadTheme();
  }, [user, defaultTheme]);

  // Apply theme to DOM and local storage
  useEffect(() => {
    if (!isThemeLoading) {
      const root = window.document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(theme);
      localStorage.setItem("theme", theme);
    }
  }, [theme, isThemeLoading]);

  const setTheme = useCallback((newTheme: Theme) => {
    rawSetTheme(newTheme);
    if (user) {
      saveThemePreference(user.uid, newTheme).catch(error => {
        console.error("Failed to save theme preference:", error);
      });
    }
  }, [user]);

  const value = {
    theme,
    setTheme,
    isThemeLoading,
  };

  return (
    <ThemeProviderContext.Provider value={value} {...props}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};