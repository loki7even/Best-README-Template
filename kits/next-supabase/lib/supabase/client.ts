// Client Supabase du navigateur : clé publique seulement, les droits viennent des politiques RLS.
import { createBrowserClient } from "@supabase/ssr";
import { envPublique } from "@/lib/env";

export function createClient() {
  const env = envPublique();
  return createBrowserClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
