import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { authService } from '../auth/AuthService';

export class HttpError extends Error {
    readonly status: number;
    readonly body: unknown;

    constructor(message: string, status: number, body: unknown) {
        super(message);
        this.name = 'HttpError';
        this.status = status;
        this.body = body;
    }
}

export function useAuthenticatedFetch() {
  const navigate = useNavigate();

  return useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
      const headers = new Headers(init.headers);

      // Ne pas fixer Content-Type pour FormData : le navigateur doit ajouter
      // lui-même le boundary multipart.
      const isFormData =
        typeof FormData !== 'undefined' && init.body instanceof FormData;

      if (!headers.has('Content-Type') && !isFormData) {
        headers.set('Content-Type', 'application/json');
      }

      if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
      }

      const token = authService.getToken();

      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      let response: Response;

      try {
        response = await fetch(input, { ...init, headers });
      } catch (error) {
        console.error('[JwtInterceptor] Erreur réseau:', error);
        throw error;
      }

      if (response.status === 401) {
        console.error('[JwtInterceptor] Token invalide ou expiré (401)');
        authService.logout();
        navigate('/login');
      } else if (response.status === 403) {
        console.error('[JwtInterceptor] Accès refusé (403)');
      }

      if (!response.ok) {
        let body: unknown;

        try {
          body = await response.clone().json();
        } catch {
          body = await response.clone().text().catch(() => null);
        }

        throw new HttpError(
          `Erreur HTTP (${response.status})`,
          response.status,
          body,
        );
      }

      return response;
    },
    [navigate],
  );
}
