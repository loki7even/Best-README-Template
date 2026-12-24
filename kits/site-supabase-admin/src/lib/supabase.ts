// Client Supabase du navigateur, créé à la première utilisation (jamais pendant le pré-rendu).
// Clé publishable seulement : ce que chacun peut lire ou écrire est décidé par les politiques RLS.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/** null si le projet n'est pas encore relié à Supabase (.env.local vide) : les pages l'affichent. */
export function supabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = import.meta.env.VITE_SUPABASE_URL;
  const cle = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  client = url && cle && typeof window !== "undefined" ? createClient(url, cle) : null;
  return client;
}
