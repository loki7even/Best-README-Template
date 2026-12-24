// Contrôle des pièges déjà rencontrés sur les projets de Lounes, lancé par `npm run lint` (donc aussi par la CI).
// Chaque règle cite le projet où le piège a coûté du temps. Détail : docs/erreurs-connues.md, § Pièges de la stack.
// Pour une exception voulue, ajouter le commentaire indiqué dans le message, avec la raison.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export type Probleme = { fichier: string; ligne: number; message: string };

// At-rules qui ne posent aucune règle hors couche (Tailwind 4 et CSS standard)
const AT_RULES_SURES = ["@import", "@theme", "@layer", "@utility", "@keyframes", "@font-face", "@custom-variant", "@variant", "@plugin", "@source", "@config", "@property", "@charset", "@reference"];

const lineOf = (text: string, index: number) => text.slice(0, index).split("\n").length;

/** Remplace les commentaires par des espaces (mêmes positions, mêmes numéros de ligne). */
function sansCommentaires(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
}

/** Blocs de premier niveau d'une feuille CSS : prélude (sélecteur ou at-rule) et position. */
function blocsRacine(css: string): { prelude: string; start: number; body: string }[] {
  const out: { prelude: string; start: number; body: string }[] = [];
  let depth = 0;
  let preludeStart = 0;
  let bodyStart = 0;
  let prelude = "";
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") {
      if (depth === 0) {
        prelude = css.slice(preludeStart, i);
        bodyStart = i + 1;
      }
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        const lead = prelude.length - prelude.trimStart().length;
        out.push({ prelude: prelude.trim(), start: preludeStart + lead, body: css.slice(bodyStart, i) });
        preludeStart = i + 1;
      }
    } else if (ch === ";" && depth === 0) {
      preludeStart = i + 1;
    }
  }
  return out;
}

/**
 * Règle CSS hors couche : Tailwind 4 range ses utilitaires dans @layer, une règle hors couche les écrase
 * quelle que soit sa précision. Vu sur Tehei (h3 resté en Spectral) puis Loudevia Games (barre transparente).
 */
export function cssHorsCouche(fichier: string, css: string): Probleme[] {
  const clean = sansCommentaires(css);
  return blocsRacine(clean)
    .filter((b) => !AT_RULES_SURES.some((a) => b.prelude.startsWith(a)))
    .filter((b) => !/hors-couche\s*:/.test(css.slice(Math.max(0, b.start - 200), b.start)))
    .map((b) => ({
      fichier,
      ligne: lineOf(css, b.start),
      message: `« ${b.prelude.replace(/\s+/g, " ").slice(0, 60)} » est hors couche et passe devant les utilitaires Tailwind : le mettre dans @layer base ou @layer components (ou commentaire /* hors-couche: raison */ juste avant)`,
    }));
}

/** Toutes les règles (à toute profondeur) : sélecteur et déclarations directes. */
function regles(css: string): { selector: string; decls: string; start: number }[] {
  const clean = sansCommentaires(css);
  const out: { selector: string; decls: string; start: number }[] = [];
  const walk = (text: string, offset: number) => {
    for (const b of blocsRacine(text)) {
      if (b.prelude.startsWith("@")) {
        walk(b.body, offset + text.indexOf(b.body, b.start));
      } else {
        out.push({ selector: b.prelude, decls: b.body.replace(/\{[\s\S]*\}/g, ""), start: offset + b.start });
      }
    }
  };
  walk(clean, 0);
  return out;
}

/**
 * Fond sur html et sur body : les calques en z-index négatif passent sous le fond de body
 * et deviennent invisibles. Vu sur Loudevia Games (aurores et étoiles disparues).
 */
export function fondHtmlEtBody(fichier: string, css: string): Probleme[] {
  const avecFond = regles(css).filter((r) => /(^|[;\s])background(-color|-image)?\s*:/.test(r.decls));
  const cible = (r: { selector: string }, tag: string) => r.selector.split(",").some((s) => new RegExp(`^${tag}(?![\\w-])`).test(s.trim()));
  const html = avecFond.some((r) => cible(r, "html") || /:root/.test(r.selector));
  return avecFond
    .filter((r) => html && cible(r, "body"))
    .filter((r) => !/fond-body\s*:/.test(css.slice(Math.max(0, r.start - 200), r.start)))
    .map((r) => ({
      fichier,
      ligne: lineOf(css, r.start),
      message: "fond déclaré sur html et sur body : les calques en z-index négatif disparaissent ; garder le fond sur html seulement (ou /* fond-body: raison */)",
    }));
}

/** Contenu entre la parenthèse ouvrante à `open` et sa fermante. */
function entreParentheses(src: string, open: number): string {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === "(") depth++;
    else if (src[i] === ")" && --depth === 0) return src.slice(open + 1, i);
  }
  return src.slice(open + 1);
}

/**
 * Sélecteur de store qui crée un tableau ou un objet à chaque lecture : useSyncExternalStore y voit
 * un changement permanent, boucle de rendus et page blanche (erreur React 185). Vu sur Loudevia Games.
 */
export function selecteurInstable(fichier: string, source: string): Probleme[] {
  // Commentaires effacés (mêmes positions) : un exemple à ne pas suivre dans un commentaire ne compte pas
  const src = source.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, " "));
  const out: Probleme[] = [];
  for (const m of src.matchAll(/\buse\w*Store\s*\(/g)) {
    const arg = entreParentheses(src, m.index + m[0].length - 1);
    const arrow = arg.indexOf("=>");
    if (arrow < 0) continue;
    const body = arg.slice(arrow + 2).trim();
    const cree = /^[[({]/.test(body) || /\.(map|filter|slice|concat|flatMap|toSorted|toReversed|sort)\s*\(|Object\.(keys|values|entries|fromEntries|assign)\s*\(|\bnew\s+\w|\.\.\./.test(body);
    if (cree) {
      out.push({
        fichier,
        ligne: lineOf(src, m.index),
        message: `sélecteur « ${body.replace(/\s+/g, " ").slice(0, 50)} » crée une valeur à chaque lecture (boucle infinie, erreur React 185) : lire la valeur stockée puis la transformer après, ou useMemo`,
      });
    }
  }
  return out;
}

/** Page privée par défaut : noindex tant que Lounes n'a pas demandé la mise en public. */
export function noindexAbsent(fichier: string, html: string): Probleme[] {
  if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html) || /public-demande\s*:/.test(html)) return [];
  return [{ fichier, ligne: 1, message: 'balise <meta name="robots" content="noindex, nofollow"> absente : un site est privé par défaut (si Lounes a demandé le public, ajouter <!-- public-demande: date -->)' }];
}

/** Icône du kit laissée en place : KZ Monteur est sorti avec l'icône de Sentinelle à force de copier. */
export function iconeDuKit(fichier: string, svg: string): Probleme[] {
  return svg.includes("data-kit-modele") ? [{ fichier, ligne: 1, message: "icône du kit laissée en place : la régénérer (node kits/creer-projet.ts icone) ou la dessiner" }] : [];
}

function fichiers(dir: string, ext: RegExp): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === "node_modules" ? [] : fichiers(p, ext);
    return ext.test(f) ? [p] : [];
  });
}

export function verifier(root: string): Probleme[] {
  const rel = (p: string) => relative(root, p);
  const read = (p: string) => readFileSync(p, "utf8");
  const out: Probleme[] = [];
  for (const f of fichiers(join(root, "src"), /\.css$/)) out.push(...cssHorsCouche(rel(f), read(f)), ...fondHtmlEtBody(rel(f), read(f)));
  for (const f of fichiers(join(root, "src"), /\.tsx?$/)) out.push(...selecteurInstable(rel(f), read(f)));
  const index = join(root, "index.html");
  if (existsSync(index)) out.push(...noindexAbsent("index.html", read(index)));
  const icon = join(root, "public", "icon.svg");
  if (existsSync(icon)) out.push(...iconeDuKit("public/icon.svg", read(icon)));
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problemes = verifier(fileURLToPath(new URL("..", import.meta.url)));
  for (const p of problemes) console.error(`${p.fichier}:${p.ligne} ${p.message}`);
  if (problemes.length) {
    console.error(`\n${problemes.length} piège(s) connu(s) détecté(s), voir docs/erreurs-connues.md.`);
    process.exit(1);
  }
  console.log("Pièges connus : aucun détecté.");
}
