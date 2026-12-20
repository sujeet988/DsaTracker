import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * The browser client for Supabase. The URL and anon key are public by design:
 * what a user may read or change is decided by the database rules in supabase/schema.sql.
 * Never put the service_role key in this app.
 */
export function createSupabaseClient(): SupabaseClient {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("VITE_BACKEND=supabase needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
  return createClient(url, key, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } });
}
