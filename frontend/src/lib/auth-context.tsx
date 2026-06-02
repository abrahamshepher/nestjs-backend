'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import * as api from './api';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  refreshTokens,
  setTokens,
} from './auth';
import { LoginInput, SignupInput, User } from './schemas';

type Status = 'loading' | 'authed' | 'anon';

interface AuthContextValue {
  user: User | null;
  status: Status;
  login: (input: LoginInput) => Promise<void>;
  signup: (input: SignupInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Refresh a bit ahead of the 15-minute access-token lifetime to keep sessions
// alive during long-lived tabs, in addition to the on-401 refresh in authedFetch.
const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  // On load, validate any stored session (authedFetch refreshes if needed).
  const bootstrap = useCallback(async () => {
    if (!getAccessToken() && !getRefreshToken()) {
      setStatus('anon');
      return;
    }
    try {
      setUser(await api.getMe());
      setStatus('authed');
    } catch {
      clearTokens();
      setUser(null);
      setStatus('anon');
    }
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  // Proactively keep the token fresh while signed in.
  useEffect(() => {
    if (status !== 'authed') return;
    const id = setInterval(() => void refreshTokens(), REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [status]);

  const login = useCallback(async (input: LoginInput) => {
    const session = await api.login(input);
    setTokens(session);
    setUser(session.user);
    setStatus('authed');
  }, []);

  const signup = useCallback(async (input: SignupInput) => {
    const session = await api.signup(input);
    setTokens(session);
    setUser(session.user);
    setStatus('authed');
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
    setStatus('anon');
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
