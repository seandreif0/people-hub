// Same mock approach as mysp-demo-app/src/auth: any non-empty username and password signs in,
// and the flag is persisted (AsyncStorage instead of localStorage).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export const AUTH_KEY = 'mysp-demo-authenticated';

export interface AuthState {
  isReady: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isReady, setReady] = useState(false);
  const [isAuthenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_KEY)
      .then((value) => setAuthenticated(value === 'true'))
      .finally(() => setReady(true));
  }, []);

  const login = useCallback((username: string, password: string) => {
    if (username.trim() === '' || password.trim() === '') return false;
    AsyncStorage.setItem(AUTH_KEY, 'true');
    setAuthenticated(true);
    return true;
  }, []);

  const logout = useCallback(() => {
    AsyncStorage.removeItem(AUTH_KEY);
    setAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ isReady, isAuthenticated, login, logout }),
    [isReady, isAuthenticated, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
