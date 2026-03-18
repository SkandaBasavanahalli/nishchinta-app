import { createClient } from '@supabase/supabase-js';

// These environment variables need to be set in a .env local file
// We use import.meta.env for Vite

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// The client is only initialized if the keys are actually present. 
// Otherwise it exports a null client so the app doesn't crash during setup.
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;
