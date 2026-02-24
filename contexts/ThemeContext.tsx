import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';

const THEME_STORAGE_KEY = 'app_theme';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

type ThemeContextType = {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setPreference: (p: ThemePreference) => void;
  navigationTheme: typeof DefaultTheme;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    SecureStore.getItemAsync(THEME_STORAGE_KEY).then((stored) => {
      if (stored && (stored === 'light' || stored === 'dark' || stored === 'system')) {
        setPreferenceState(stored as ThemePreference);
      }
    }).catch(() => {});
  }, []);

  const setPreference = useCallback((p: ThemePreference) => {
    setPreferenceState(p);
    SecureStore.setItemAsync(THEME_STORAGE_KEY, p).catch(() => {});
  }, []);

  const resolved: ResolvedTheme =
    preference === 'system' ? (systemScheme ?? 'light') : preference;

  const navigationTheme = resolved === 'dark' ? DarkTheme : DefaultTheme;

  const value: ThemeContextType = {
    preference,
    resolved,
    setPreference,
    navigationTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      <NavThemeProvider value={navigationTheme}>{children}</NavThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export function useResolvedTheme(): ResolvedTheme {
  const { resolved } = useTheme();
  return resolved;
}
