import type { AuthUser } from '@/types';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const BIOMETRIC_CREDENTIALS_KEY = 'biometric_login_credentials';

type AuthContextType = {
  user: AuthUser | null;
  login: (username: string, password: string) => boolean;
  loginWithBiometric: () => Promise<AuthUser | null>;
  logout: () => void;
  isAdmin: boolean;
  biometricAvailable: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

const ADMIN_USER: AuthUser = { role: 'admin', id: 'admin', code: 'admin', name: 'Admin' };

function parseStoredUser(json: string): AuthUser | null {
  try {
    const o = JSON.parse(json);
    if (o && typeof o.role === 'string' && (o.role === 'admin' || o.role === 'user') && typeof o.id === 'string' && typeof o.code === 'string' && typeof o.name === 'string') {
      return o as AuthUser;
    }
  } catch {
    // ignore
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [hasHardware, enrolled, stored] = await Promise.all([
          LocalAuthentication.hasHardwareAsync(),
          LocalAuthentication.getEnrolledLevelAsync().then((l) => l > 0),
          SecureStore.getItemAsync(BIOMETRIC_CREDENTIALS_KEY),
        ]);
        if (!cancelled && hasHardware && enrolled && stored) {
          setBiometricAvailable(true);
        }
      } catch {
        if (!cancelled) setBiometricAvailable(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback((username: string, password: string): boolean => {
    const u = username.trim().toLowerCase();
    const p = password.trim();

    if (p !== '123456') return false;

    let authUser: AuthUser;
    if (u === 'admin') {
      authUser = ADMIN_USER;
    } else if (/^hk\d+$/.test(u)) {
      const id = u === 'hk001' ? 'u1' : `u${u.replace('hk', '')}`;
      authUser = {
        role: 'user',
        id,
        code: u.toUpperCase(),
        name: u === 'hk001' ? 'Ramesh' : `Member ${u.toUpperCase()}`,
      };
    } else {
      return false;
    }

    setUser(authUser);
    // Store for biometric login next time (first-time login by password; next time can use biometric)
    SecureStore.setItemAsync(BIOMETRIC_CREDENTIALS_KEY, JSON.stringify(authUser)).catch(() => {});
    return true;
  }, []);

  const loginWithBiometric = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const { success } = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Sign in to Housekeeping',
        fallbackLabel: 'Use password',
      });
      if (!success) return null;
      const stored = await SecureStore.getItemAsync(BIOMETRIC_CREDENTIALS_KEY);
      const authUser = stored ? parseStoredUser(stored) : null;
      if (authUser) setUser(authUser);
      return authUser;
    } catch {
      return null;
    }
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const value: AuthContextType = {
    user,
    login,
    loginWithBiometric,
    logout,
    isAdmin: user?.role === 'admin',
    biometricAvailable,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
