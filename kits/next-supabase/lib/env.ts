// Variables d'environnement lues et validées en un seul endroit. Une variable manquante donne un message clair
// au lieu d'un `undefined` qui casse plus loin. Toute nouvelle variable va aussi dans .env.example.
import { z } from "zod";

const publiques = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

/** Variables publiques : lues ici par leur nom complet, sinon Next.js ne les recopie pas dans le navigateur. */
export function envPublique() {
  const lu = publiques.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  if (!lu.success) {
    const noms = lu.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Variables manquantes ou invalides : ${noms}. Les remplir dans .env.local (voir .env.example) et chez l'hébergeur.`);
  }
  return lu.data;
}
