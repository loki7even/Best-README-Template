// Webhook du prestataire : seule source de vérité pour « payé ». Signature vérifiée avant tout.
// Stripe > Développeurs > Webhooks : https://<site>/api/paiement/webhook, événements checkout.session.*
import { NextResponse } from "next/server";
import { envoyerMail } from "@/lib/mail";
import { prestataire } from "@/lib/paiement";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const corps = await request.text(); // texte brut : la signature porte sur les octets reçus
  let evt;
  try {
    evt = await prestataire().lireWebhook(corps, request.headers);
  } catch (e) {
    console.error("webhook refusé", e);
    return NextResponse.json({ erreur: "signature invalide" }, { status: 400 });
  }
  if (evt.type === "ignore") return NextResponse.json({ recu: true });

  const admin = createAdminClient();
  const statut = evt.type === "paye" ? "paid" : "failed";
  // Idempotent : un webhook rejoué ne change rien à une commande déjà réglée
  const { data: commande, error } = await admin
    .from("orders")
    .update({ status: statut, provider_ref: evt.idPrestataire })
    .eq("id", evt.reference)
    .neq("status", "paid")
    .select("id, user_id")
    .maybeSingle();
  if (error) return NextResponse.json({ erreur: "base indisponible" }, { status: 500 }); // le prestataire réessaiera

  if (commande && evt.type === "paye") {
    const { data: u } = await admin.auth.admin.getUserById(commande.user_id);
    if (u.user?.email) await envoyerMail({ a: u.user.email, sujet: "Paiement reçu", html: `<p>Merci, votre paiement de ${(evt.montantCentimes / 100).toFixed(2)} € est bien reçu.</p>` });
  }
  return NextResponse.json({ recu: true });
}
