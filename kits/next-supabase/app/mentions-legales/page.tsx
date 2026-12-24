import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales", description: "Éditeur, hébergeur et propriété intellectuelle du site __NOM__." };

// Modèle à compléter avant toute mise en ligne (skill site-mise-en-ligne)
export default function Page() {
  return (
    <article className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Mentions légales</h1>
      <h2 className="text-xl font-semibold">Éditeur</h2>
      <p>{SITE.editeur}. Contact : {SITE.contact}.</p>
      <p>[Forme juridique, capital, adresse du siège, SIRET ou RCS, numéro de TVA, directeur de la publication.]</p>
      <h2 className="text-xl font-semibold">Hébergeur</h2>
      <p>{SITE.hebergeur}</p>
      <h2 className="text-xl font-semibold">Propriété intellectuelle</h2>
      <p>[Textes, images et marques : à qui ils appartiennent, conditions de réutilisation.]</p>
      <p className="text-sm text-gray-400">Mise à jour : __DATE__</p>
    </article>
  );
}
