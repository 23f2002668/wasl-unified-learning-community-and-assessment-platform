import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ApiError, authApi, getStoredToken, type SafeUser } from '../lib/api';

export type UserRole = 'learner' | 'hr' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  organization?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (
      email: string,
      password: string,
      role: UserRole
  ) => Promise<{ ok: boolean; error?: string; redirectTo?: string }>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    organization?: string;
  }) => Promise<{ ok: boolean; error?: string; redirectTo?: string }>;
  logout: () => void;
  demoSignIn: (role: UserRole) => Promise<string>;
}

const USER_CACHE_KEY = 'wasl-current-user-v2';
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

export function getHomeRouteForRole(role: UserRole): string {
  if (role === 'hr') return '/hr';
  if (role === 'admin') return '/admin';
  return '/dashboard';
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toFrontendRole(backendRole: SafeUser['role']): UserRole {
  if (backendRole === 'HR') return 'hr';
  if (backendRole === 'ADMIN') return 'admin';
  return 'learner';
}

function mapSafeUserToAuthUser(u: SafeUser): AuthUser {
  return {
    id: String(u.id),
    name: u.displayName,
    email: u.email,
    role: toFrontendRole(u.role),
    initials: u.initials || getInitials(u.displayName),
    organization: u.organization ?? undefined,
  };
}

const DEMO_CREDENTIALS: Record<UserRole, { email: string; password: string }> = {
  learner: { email: 'amina@wasl.app', password: 'Password1!' },
  hr: { email: 'hana@techcorp.io', password: 'Password1!' },
  admin: { email: 'admin@wasl.app', password: 'Password1!' },
};

export function getDemoCredentials(role: UserRole) {
  return DEMO_CREDENTIALS[role];
}

function loadCachedUser(): AuthUser | null {
  try {
    if (!getStoredToken()) return null;
    const raw = localStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadCachedUser);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      localStorage.removeItem(USER_CACHE_KEY);
      return;
    }

    let cancelled = false;
    authApi
        .me()
        .then((res) => {
          if (cancelled) return;
          const mapped = mapSafeUserToAuthUser(res.user);
          setUser(mapped);
          localStorage.setItem(USER_CACHE_KEY, JSON.stringify(mapped));
        })
        .catch(() => {
          if (cancelled) return;
          authApi.logout();
          setUser(null);
          localStorage.removeItem(USER_CACHE_KEY);
        });

    return () => {
      cancelled = true;
    };
  }, []);

  const persistUser = (safeUser: SafeUser) => {
    const mapped = mapSafeUserToAuthUser(safeUser);
    setUser(mapped);
    try {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(mapped));
    } catch {
      // ignore storage quota errors
    }
    return mapped;
  };

  const login = async (email: string, password: string, _role: UserRole) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both your email and password.' };
    }

    try {
      const res = await authApi.login({ email: cleanEmail, password });
      const mapped = persistUser(res.user);
      return { ok: true, redirectTo: getHomeRouteForRole(mapped.role) };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message };
      }
      return { ok: false, error: 'Unable to connect to the server.' };
    }
  };

  const demoSignIn = async (role: UserRole): Promise<string> => {
    const creds = DEMO_CREDENTIALS[role];
    try {
      const res = await authApi.login(creds);
      const mapped = persistUser(res.user);
      return getHomeRouteForRole(mapped.role);
    } catch {
      return getHomeRouteForRole(role);
    }
  };

  const register = async (input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    organization?: string;
  }) => {
    // Map UI tab → server role enum. Admin cannot self-register.
    const serverRole =
        input.role === 'learner' ? 'STUDENT' :
            input.role === 'hr'      ? 'HR'      :
                null;

    if (!serverRole) {
      return {
        ok: false,
        error: 'Admin accounts must be created by an existing administrator. Choose Learner or HR.',
      };
    }

    const body: Record<string, unknown> = {
      name: input.name.trim(),
      email: input.email.trim(),
      password: input.password,
      role: serverRole,
    };
    const org = input.organization?.trim();
    if (org) body.organization = org;

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail = Array.isArray(data?.details)
            ? data.details
                .map((d: any) => `${(d.path ?? []).join('.')}: ${d.message ?? 'invalid'}`)
                .join('; ')
            : null;
        return {
          ok: false,
          error: detail || data.error || `Registration failed (${res.status})`,
        };
      }

      // Persist token so refresh keeps the session
      if (typeof data.token === 'string' && data.token.length > 0) {
        localStorage.setItem('wasl.token', data.token);
      }

      // Map raw API user → AuthUser before storing in state
      const mapped = persistUser(data.user as SafeUser);
      return { ok: true, redirectTo: getHomeRouteForRole(mapped.role) };
    } catch {
      return { ok: false, error: 'Cannot reach the API server. Is the backend running?' };
    }
  };

  const logout = () => {
    try {
      authApi.logout();
    } catch {
      // ignore if network fails
    }
    setUser(null);
    try {
      localStorage.removeItem(USER_CACHE_KEY);
      localStorage.removeItem('wasl.token');
    } catch {
      // ignore
    }
  };

  const value: AuthContextValue = {
    user,
    login,
    register,
    logout,
    demoSignIn,
  };

  return (
      <AuthContext.Provider value={value}>
        {children}
      </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}