// Modèle à compléter avant toute mise en ligne (skill site-mise-en-ligne)
export function MentionsLegales() {
  return (
    <article className="space-y-4 py-8">
      <h1 className="text-2xl font-bold">Mentions légales</h1>
      <h2 className="text-xl font-semibold">Éditeur</h2>
      <p>[Raison sociale, forme juridique, adresse, SIRET, directeur de la publication, contact.]</p>
      <h2 className="text-xl font-semibold">Hébergeur</h2>
      <p>[IONOS SE, Elgendorfer Str. 57, 56410 Montabaur, Allemagne / OVH SAS, 2 rue Kellermann, 59100 Roubaix, France.]</p>
      <h2 className="text-xl font-semibold">Données personnelles</h2>
      <p>Les messages du formulaire de contact sont conservés dans Supabase [région] pour vous répondre, puis supprimés au bout de [durée]. Accès, rectification, effacement : [contact]. Réclamation possible auprès de la CNIL. Aucun cookie de mesure d'audience.</p>
      <p className="text-sm text-gray-400">Mise à jour : __DATE__</p>
    </article>
  );
}
