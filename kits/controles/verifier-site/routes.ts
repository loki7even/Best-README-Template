// Routes à vérifier et réglages de la suite verifier-site, lus dans verifier-site.json (facultatif).
// Sans réglage : routes du sitemap de dist/ s'il existe, sinon l'accueil seul ; toutes privées.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type ReglagesSite = {
  /** Chemins à vérifier ("/", "/contact", "/#/a-propos" pour un site à routes par ancre). */
  routes?: string[];
  /** Sitemap à lire si `routes` est absent (chemin dans le projet). */
  sitemap?: string;
  /** Pages que Lounes a demandé de publier : indexables, avec canonique et og:image. Toutes les autres doivent être noindex. */
  publiques?: string[];
  /** Le contenu doit être lisible sans JavaScript (site pré-rendu ou Next.js). false pour une appli à routes par ancre. */
  sansJavaScript?: boolean;
  /** Commande qui sert le site construit ({port} remplacé). Par défaut : build puis serveur statique de dist/. */
  serveur?: string;
  /** Messages de console tolérés (expressions régulières). */
  consoleIgnoree?: string[];
};

export type Route = { chemin: string; publique: boolean; document: boolean };

/** Chemins (pathname + ancre) des <loc> d'un sitemap. */
export function cheminsDuSitemap(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => {
    try {
      const u = new URL(m[1]!);
      return `${u.pathname}${u.hash}`;
    } catch {
      return m[1]!;
    }
  });
}

export function lireReglagesSite(racine: string): ReglagesSite {
  const p = join(racine, "verifier-site.json");
  return existsSync(p) ? (JSON.parse(readFileSync(p, "utf8")) as ReglagesSite) : {};
}

export function routes(racine: string, r: ReglagesSite = lireReglagesSite(racine)): Route[] {
  let chemins = r.routes;
  if (!chemins?.length) {
    const sitemap = join(racine, r.sitemap ?? "dist/sitemap.xml");
    chemins = existsSync(sitemap) ? cheminsDuSitemap(readFileSync(sitemap, "utf8")) : ["/"];
  }
  const publiques = new Set(r.publiques ?? []);
  return [...new Set(chemins)].map((chemin) => ({ chemin, publique: publiques.has(chemin), document: !chemin.includes("#") }));
}

/** Nom de fichier lisible pour une capture ("/" → accueil, "/#/a-propos" → a-propos). */
export function nomCapture(chemin: string): string {
  return chemin.replace(/^\/?#?\/?/, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "accueil";
}

/** Doublons d'une valeur (titre, description) entre routes : [valeur, chemins]. */
export function doublons(valeurs: { chemin: string; valeur: string }[]): [string, string[]][] {
  const par = new Map<string, string[]>();
  for (const v of valeurs) par.set(v.valeur, [...(par.get(v.valeur) ?? []), v.chemin]);
  return [...par.entries()].filter(([, c]) => c.length > 1);
}
