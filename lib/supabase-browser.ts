'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Client Supabase du navigateur, pour les comptes lecteurs (page /polls) : garde la session du lecteur
// et lit le lien de connexion reçu par e-mail. Les pages publiques continuent de lire via lib/supabase.ts.
let client: SupabaseClient | null = null;

export function browserClient(): SupabaseClient {
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'statlas-reader' },
    });
  }
  return client;
}

// Mot de passe oublié : client de passage, qui ne garde rien dans le navigateur et ne touche pas à la session du lecteur.
export function recoveryClient(): SupabaseClient {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'statlas-recovery' },
  });
}
