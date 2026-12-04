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
export const isDeployedBrowser =
  typeof window !== 'undefined' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname);

const supabaseUrl = isDeployedBrowser
  ? `${window.location.origin}/sb`
  : rawSupabaseUrl;

/**
 * Normalize Supabase storage URLs so uploaded photos/videos also load
 * through the Vercel /sb proxy in production browsers.
 */
export function normalizeMediaUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (!isDeployedBrowser) return url;

  const storageMarker = '/storage/v1/object/public/';
  if (url.includes('.supabase.co' + storageMarker)) {
    const idx = url.indexOf(storageMarker);
    return `${window.location.origin}/sb${url.slice(idx)}`;
  }
  return url;
}

export const isSupabaseConfigured = Boolean(rawSupabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
