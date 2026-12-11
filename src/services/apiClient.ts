/**
 * Future-ready API client configuration for FastAPI / Supabase integration.
 * Currently operates in frontend preview mode backed by typed mock services.
 */

export interface BackendConfig {
  mode: 'mock' | 'fastapi' | 'supabase';
  apiBaseUrl: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

export const backendConfig: BackendConfig = {
  mode: 'mock',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
};

export async function apiRequest<T>(
  _endpoint: string,
  _options?: RequestInit,
  fallback?: () => T | Promise<T>
): Promise<T> {
  if (backendConfig.mode === 'mock' && fallback) {
    return Promise.resolve(fallback());
  }

  const response = await fetch(`${backendConfig.apiBaseUrl}${_endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(_options?.headers ?? {}),
    },
    ..._options,
  });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}
