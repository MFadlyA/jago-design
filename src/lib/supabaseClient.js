import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Convert a plain username into an internal synthetic email for Supabase Auth.
 * Users only ever see and type their username; email is never exposed in the UI.
 */
export const normalizeUsername = (raw = '') =>
  String(raw)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');

export const isValidUsername = (username) => /^[a-z0-9._-]{3,30}$/.test(username);

export const usernameToInternalEmail = (username) =>
  `${normalizeUsername(username)}@users.jagostudio.app`;
