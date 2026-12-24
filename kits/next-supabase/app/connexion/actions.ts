"use server";

import { z } from "zod";
import { envPublique } from "@/lib/env";
import { cheminSur } from "@/lib/redirection";
import { createClient } from "@/lib/supabase/server";

export type EtatConnexion = { statut: "repos" | "envoye" | "erreur"; message?: string };

const schema = z.object({ email: z.email("Adresse e-mail invalide"), suivant: z.string().optional() });

/** Lien magique : validation côté serveur, puis Supabase envoie l'e-mail (modèle à régler dans Supabase > Auth). */
export async function envoyerLien(_: EtatConnexion, donnees: FormData): Promise<EtatConnexion> {
  const lu = schema.safeParse({ email: donnees.get("email"), suivant: donnees.get("suivant") ?? undefined });
  if (!lu.success) return { statut: "erreur", message: lu.error.issues[0]?.message ?? "Formulaire invalide" };
  const site = envPublique().NEXT_PUBLIC_SITE_URL;
  const suivant = cheminSur(lu.data.suivant ?? "/espace", site);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: lu.data.email,
    options: { emailRedirectTo: `${site}/auth/confirm?next=${encodeURIComponent(suivant)}` },
  });
  if (error) return { statut: "erreur", message: "L'envoi a échoué, réessayez dans une minute." };
  return { statut: "envoye", message: "Lien envoyé : ouvrez l'e-mail sur cet appareil." };
}
