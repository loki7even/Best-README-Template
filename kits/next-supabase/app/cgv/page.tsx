import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions générales de vente", description: "Prix, commande, paiement, rétractation et garanties des ventes de __NOM__." };

// Modèle à compléter avant toute mise en ligne (skill site-mise-en-ligne)
export default function Page() {
  return (
    <article className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Conditions générales de vente</h1>
      <p>[À rédiger ou faire relire : objet, prix TTC, commande, paiement, livraison ou exécution, droit de rétractation de 14 jours (et ses exceptions), garanties, médiation de la consommation, droit applicable.]</p>
      <p>Vendeur : {SITE.editeur} ({SITE.contact}).</p>
      <p className="text-sm text-gray-400">Mise à jour : __DATE__</p>
    </article>
  );
}
