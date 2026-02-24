import { useColorScheme as useRNColorScheme } from 'react-native';

import { useTheme } from '@/contexts/ThemeContext';

/**
 * Returns the effective color scheme (light/dark) for the app.
 * Uses ThemeContext when available so user preference is respected;
 * otherwise falls back to system preference.
 */
export function useColorScheme(): 'light' | 'dark' | null | undefined {
  // Prefer app preference (ThemeProvider), fallback to system if hook used outside provider.
  try {
    return useTheme().resolved;
  } catch {
    const systemScheme = useRNColorScheme();
    return systemScheme ?? 'light';
  }
}
