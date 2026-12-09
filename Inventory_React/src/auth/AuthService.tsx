import { useSyncExternalStore } from 'react';
import type { LoginRequest, LoginResponse, User } from './user.types.tsx';
import { API_BASE_URL } from '../shared/api-base-url';

const TOKEN_KEY = 'jwt_token';

type Listener = () => void;

const listeners = new Set<Listener>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function decodeToken(token: string): Record<string, unknown> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token');
  }

  // Un segment JWT utilise du base64url, sans nécessairement le padding.
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const payload = atob(padded);

  return JSON.parse(payload) as Record<string, unknown>;
}

function getUserFromStorage(): User | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const token = window.localStorage.getItem(TOKEN_KEY);
  if (!token) {
    return null;
  }

  try {
    const payload = decodeToken(token);

    return {
      id: String(payload.sub ?? payload.id ?? ''),
      email: String(payload.email ?? ''),
      name: String(payload.name ?? ''),
    };
  } catch {
    return null;
  }
}

let currentUser: User | null = getUserFromStorage();

function getSnapshot(): User | null {
  return currentUser;
}

function setCurrentUser(user: User | null): void {
  currentUser = user;
  notify();
}

function getToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token);
}

async function login(credentials: LoginRequest): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw new Error(`Échec de la connexion (${response.status})`);
  }

  const data = (await response.json()) as LoginResponse;

  setToken(data.access_token);
  setCurrentUser(getUserFromStorage());

  return data;
}

function logout(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(TOKEN_KEY);
  }

  setCurrentUser(null);
}

function isAuthenticated(): boolean {
  return Boolean(getToken());
}

function getCurrentUser(): User | null {
  return currentUser;
}

export const authService = {
  login,
  logout,
  getToken,
  isAuthenticated,
  getCurrentUser,
};

/** À utiliser dans les composants React pour suivre les changements d’utilisateur. */
export function useCurrentUser(): User | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
