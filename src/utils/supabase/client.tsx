import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

let supabaseInstance: ReturnType<typeof createSupabaseClient> | null = null;

export const createClient = () => {
  if (!supabaseInstance) {
    supabaseInstance = createSupabaseClient(
      `https://${projectId}.supabase.co`,
      publicAnonKey
    );
  }
  return supabaseInstance;
};

export const getServerUrl = (route: string) => {
  return `https://${projectId}.supabase.co/functions/v1/make-server-5ca581c8${route}`;
};

export const getAuthHeader = (token?: string) => {
  return {
    'Authorization': `Bearer ${token || publicAnonKey}`,
    'Content-Type': 'application/json'
  };
};
