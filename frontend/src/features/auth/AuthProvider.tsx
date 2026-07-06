import type { ReactNode } from 'react';
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../../api/authApi';
import type { CurrentUser, LoginRequest } from '../../types/auth';
import { clearAuthStorage, getStoredToken, getStoredUser, setStoredToken, setStoredUser } from './authStorage';

type AuthContextValue = {
  user: CurrentUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (request: LoginRequest) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<CurrentUser | null>(() => getStoredUser());
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const logout = useCallback(() => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const me = await authApi.me();
    const nextUser: CurrentUser = {
      id: me.id,
      fullName: me.name,
      email: me.email,
      role: me.role
    };
    setStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    async function bootstrap() {
      const existingToken = getStoredToken();
      if (!existingToken) {
        setIsBootstrapping(false);
        return;
      }

      try {
        await refreshMe();
      } catch {
        logout();
      } finally {
        setIsBootstrapping(false);
      }
    }

    void bootstrap();
  }, [logout, refreshMe]);

  const login = useCallback(async (request: LoginRequest) => {
    const response = await authApi.login(request);
    const nextUser: CurrentUser = {
      id: response.id,
      fullName: response.fullName,
      email: response.email,
      role: response.role
    };

    setStoredToken(response.token);
    setStoredUser(nextUser);
    setToken(response.token);
    setUser(nextUser);

    try {
      await refreshMe();
    } catch {
      // Login response is already authoritative enough for this local demo.
    }
  }, [refreshMe]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isBootstrapping,
    login,
    logout,
    refreshMe
  }), [user, token, isBootstrapping, login, logout, refreshMe]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
