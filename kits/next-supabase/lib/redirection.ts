/** Garde seulement un chemin de ce site (évite qu'un lien magique renvoie vers un site tiers). */
export function cheminSur(suivant: string | null, origine: string): string {
  if (!suivant) return "/";
  const cible = URL.parse(suivant, origine);
  const base = new URL(origine);
  if (!cible || !["http:", "https:"].includes(cible.protocol) || cible.host !== base.host || cible.pathname.startsWith("//")) return "/";
  return `${cible.pathname}${cible.search}${cible.hash}`;
}
