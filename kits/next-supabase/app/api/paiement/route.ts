// Crée une commande (RLS : au nom de la personne connectée) puis la page de paiement du prestataire.
import { NextResponse } from "next/server";
import { z } from "zod";
import { envPublique } from "@/lib/env";
import { prestataire } from "@/lib/paiement";
import { totalCentimes } from "@/lib/paiement/provider";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  articles: z.array(z.object({ nom: z.string().min(1).max(120), prixCentimes: z.number().int().min(0), quantite: z.number().int().min(1).max(99) })).min(1),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return NextResponse.json({ erreur: "Connexion requise" }, { status: 401 });

  const lu = schema.safeParse(await request.json().catch(() => null));
  if (!lu.success) return NextResponse.json({ erreur: "Panier invalide" }, { status: 400 });
  // Les prix viennent normalement de la base, jamais du navigateur : remplacer par une lecture de la table des produits
  const montant = totalCentimes(lu.data.articles);

  const { data: commande, error } = await supabase.from("orders").insert({ user_id: data.claims.sub, amount_cents: montant }).select("id").single();
  if (error || !commande) return NextResponse.json({ erreur: "Commande impossible à créer" }, { status: 500 });

  const site = envPublique().NEXT_PUBLIC_SITE_URL;
  try {
    const { url } = await prestataire().creerPaiement({
      reference: commande.id,
      articles: lu.data.articles,
      email: typeof data.claims.email === "string" ? data.claims.email : undefined,
      urlSucces: `${site}/espace?commande=${commande.id}`,
      urlAnnulation: `${site}/espace?annule=1`,
    });
    return NextResponse.json({ url });
  } catch (e) {
    console.error("paiement", e);
    return NextResponse.json({ erreur: "Le paiement n'a pas pu démarrer" }, { status: 502 });
  }
}
