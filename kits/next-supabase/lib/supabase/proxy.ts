// Rafraîchit la session à chaque requête (appelé par proxy.ts) et protège l'espace connecté.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Chemins réservés aux personnes connectées
const PROTEGES = ["/espace"];

export async function updateSession(request: NextRequest) {
  let reponse = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) return reponse; // projet pas encore relié à Supabase : les pages publiques restent visibles

  const supabase = createServerClient(url, cle, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(aEcrire, entetes) {
        for (const { name, value } of aEcrire) request.cookies.set(name, value);
        reponse = NextResponse.next({ request });
        for (const { name, value, options } of aEcrire) reponse.cookies.set(name, value, options);
        // En-têtes anti-cache : sans eux, un CDN pourrait servir la session d'une personne à une autre
        for (const [k, v] of Object.entries(entetes ?? {})) reponse.headers.set(k, v);
      },
    },
  });

  // Rien entre createServerClient et getClaims : sinon des déconnexions aléatoires (doc Supabase)
  const { data } = await supabase.auth.getClaims();
  const connecte = Boolean(data?.claims);

  if (!connecte && PROTEGES.some((p) => request.nextUrl.pathname.startsWith(p))) {
    const cible = request.nextUrl.clone();
    cible.pathname = "/connexion";
    cible.search = `?suivant=${encodeURIComponent(request.nextUrl.pathname)}`;
    return NextResponse.redirect(cible);
  }
  return reponse;
}
