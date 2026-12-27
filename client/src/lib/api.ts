// client/src/lib/api.ts
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
const TOKEN_KEY = 'wasl.token';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface SafeUser {
  id: number;
  email: string;
  role: 'STUDENT' | 'EDUCATOR' | 'HR' | 'ADMIN';
  status: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string | null;
  location?: string | null;
  organization?: string | null;
  skills?: string[];
  initials?: string;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
  } catch {
    throw new ApiError(0, 'Cannot reach the API server.');
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
      else if (Array.isArray(data?.details) && data.details[0]?.message) {
        message = data.details[0].message;
      }
    } catch { /* ignore */ }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const authApi = {
  async login(payload: { email: string; password: string }): Promise<{ user: SafeUser; token?: string }> {
    const data = await request<{ user: SafeUser; token?: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (data.token) {
      try { localStorage.setItem(TOKEN_KEY, data.token); } catch { /* ignore */ }
    }
    return data;
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    role: 'STUDENT' | 'HR';
    organization?: string;
  }): Promise<{ user: SafeUser; token?: string }> {
    const data = await request<{ user: SafeUser; token?: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (data.token) {
      try { localStorage.setItem(TOKEN_KEY, data.token); } catch { /* ignore */ }
    }
    return data;
  },

  async me(): Promise<{ user: SafeUser }> {
    return request<{ user: SafeUser }>('/auth/me');
  },

  logout(): void {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
};
