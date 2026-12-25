import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Politique de confidentialité", description: "Données personnelles traitées par __NOM__, finalités, durées, sous-traitants et droits." };

// Modèle à compléter avant toute mise en ligne (skill site-mise-en-ligne)
export default function Page() {
  return (
    <article className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Politique de confidentialité</h1>
      <p>Responsable du traitement : {SITE.editeur} ({SITE.contact}).</p>
      <h2 className="text-xl font-semibold">Données collectées</h2>
      <p>Adresse e-mail (connexion par lien), commandes et paiements (le paiement lui-même est traité par Stripe, qui ne nous transmet pas votre carte). [Compléter selon le site.]</p>
      <h2 className="text-xl font-semibold">Finalités et durée</h2>
      <p>[Pourquoi, sur quelle base légale (contrat, obligation légale, consentement), combien de temps.]</p>
      <h2 className="text-xl font-semibold">Sous-traitants</h2>
      <p>Supabase (base de données et connexion), Stripe (paiement), Resend (e-mails), hébergeur du site. [Lieux de stockage.]</p>
      <h2 className="text-xl font-semibold">Vos droits</h2>
      <p>Accès, rectification, effacement, opposition, portabilité : écrire à {SITE.contact}. Réclamation possible auprès de la CNIL (cnil.fr).</p>
      <h2 className="text-xl font-semibold">Cookies</h2>
      <p>Seuls des cookies nécessaires à la connexion sont déposés : aucun consentement n'est demandé. [Si une mesure d'audience est ajoutée, compléter et ajouter le bandeau.]</p>
      <p className="text-sm text-gray-400">Mise à jour : __DATE__</p>
    </article>
  );
}
