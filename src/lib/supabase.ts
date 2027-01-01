import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Retrieve credentials from Vite env or user runtime settings
const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(customUrl?: string, customKey?: string): SupabaseClient | null {
  const url = customUrl || envUrl || localStorage.getItem('looply_supabase_url') || '';
  const key = customKey || envKey || localStorage.getItem('looply_supabase_key') || '';

  if (!url || !key) {
    return null;
  }

  if (!clientInstance) {
    try {
      clientInstance = createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
    } catch (e) {
      console.warn('Failed to initialize Supabase client:', e);
      return null;
    }
  }

  return clientInstance;
}

export function saveSupabaseConfig(url: string, key: string) {
  if (url && key) {
    localStorage.setItem('looply_supabase_url', url.trim());
    localStorage.setItem('looply_supabase_key', key.trim());
    clientInstance = null; // force re-create
  } else {
    localStorage.removeItem('looply_supabase_url');
    localStorage.removeItem('looply_supabase_key');
    clientInstance = null;
  }
}

export function getStoredSupabaseConfig() {
  return {
    url: import.meta.env.VITE_SUPABASE_URL || localStorage.getItem('looply_supabase_url') || '',
    key: import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem('looply_supabase_key') || '',
    isConfigured: Boolean(
      (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY) ||
      (localStorage.getItem('looply_supabase_url') && localStorage.getItem('looply_supabase_key'))
    ),
  };
}
