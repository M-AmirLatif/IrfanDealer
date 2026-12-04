import { createClient } from '@supabase/supabase-js';

const getEnv = (key) => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return '';
};

const rawSupabaseUrl = getEnv('VITE_SUPABASE_URL').trim();
const supabaseAnonKey = getEnv('VITE_SUPABASE_ANON_KEY').trim();

// Route production browser traffic through Vercel's /sb reverse proxy
// to bypass ISP-level TLS resets on *.supabase.co domains.
const isDeployedBrowser =
  typeof window !== 'undefined' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname);

const supabaseUrl = isDeployedBrowser
  ? `${window.location.origin}/sb`
  : rawSupabaseUrl;

export const isSupabaseConfigured = Boolean(rawSupabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
