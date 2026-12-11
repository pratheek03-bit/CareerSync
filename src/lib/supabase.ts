import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

function validateSupabaseEnv(): {
  url: string | null;
  anonKey: string | null;
  error: string | null;
} {
  const url = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  const anonKey = typeof rawAnonKey === 'string' ? rawAnonKey.trim() : '';

  const missing: string[] = [];
  if (!url || url === 'https://your-project-ref.supabase.co') {
    missing.push('VITE_SUPABASE_URL');
  }
  if (!anonKey || anonKey === 'your-supabase-anon-or-publishable-key') {
    missing.push('VITE_SUPABASE_ANON_KEY');
  }

  if (missing.length > 0) {
    return {
      url: null,
      anonKey: null,
      error: `Supabase authentication is not configured. Missing ${missing.join(' and ')} in your environment (.env.local).`,
    };
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        url: null,
        anonKey: null,
        error: 'Invalid VITE_SUPABASE_URL: must be an http(s) URL.',
      };
    }
  } catch {
    return {
      url: null,
      anonKey: null,
      error: 'Invalid VITE_SUPABASE_URL format.',
    };
  }

  return { url, anonKey, error: null };
}

const envCheck = validateSupabaseEnv();

export const supabaseConfigError: string | null = envCheck.error;
export const isSupabaseConfigured: boolean = envCheck.error === null;

export const supabase: SupabaseClient | null =
  envCheck.url && envCheck.anonKey
    ? createClient(envCheck.url, envCheck.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      supabaseConfigError ||
        'Supabase client is unavailable because environment variables are missing.'
    );
  }
  return supabase;
}
