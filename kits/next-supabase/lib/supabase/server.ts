// Client Supabase des composants serveur, actions et routes : session lue dans les cookies.
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { envPublique } from "@/lib/env";
import { envServeur, exiger } from "@/lib/env.server";

export async function createClient() {
  const store = await cookies(); // en premier : rend la page dynamique avant toute autre lecture
  const env = envPublique();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(aEcrire) {
        // Un composant serveur ne peut pas écrire de cookie : proxy.ts rafraîchit la session à sa place
        try {
          for (const { name, value, options } of aEcrire) store.set(name, value, options);
        } catch {
          /* appelé depuis un composant serveur */
        }
      },
    },
  });
}

/**
 * Client avec la clé secrète : passe outre RLS. Réservé aux webhooks et tâches serveur qui n'agissent pas
 * au nom d'un utilisateur connecté (exemple : enregistrer un paiement confirmé par Stripe).
 */
export function createAdminClient() {
  return createAdmin(envPublique().NEXT_PUBLIC_SUPABASE_URL, exiger(envServeur(), "SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
