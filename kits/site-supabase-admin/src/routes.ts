// Registre des pages : titre et description propres à chacune (vérifiés par les tests et verifier-site).
// prerendu: false = page rendue dans le navigateur seulement (espace d'administration).
export type RouteSite = { chemin: string; titre: string; description: string; prerendu: boolean };

export const NOM_SITE = "__NOM__";

export const ROUTES: RouteSite[] = [
  { chemin: "/", titre: NOM_SITE, description: "[Ce que propose __NOM__, en 120 à 160 caractères.]", prerendu: true },
  { chemin: "/contact/", titre: `Contact · ${NOM_SITE}`, description: "Écrire à __NOM__ : formulaire de contact, réponse sous deux jours ouvrés.", prerendu: true },
  { chemin: "/mentions-legales/", titre: `Mentions légales · ${NOM_SITE}`, description: "Éditeur, hébergeur, données personnelles et propriété intellectuelle du site __NOM__.", prerendu: true },
  { chemin: "/admin/", titre: `Administration · ${NOM_SITE}`, description: "Espace d'administration de __NOM__, réservé à l'équipe.", prerendu: false },
];

/** Route d'un chemin ("/contact" et "/contact/" sont la même page) ; undefined si inconnue. */
export function routePour(chemin: string): RouteSite | undefined {
  const propre = chemin.split(/[?#]/)[0]!.replace(/\/?$/, "/");
  return ROUTES.find((r) => r.chemin === propre);
}
