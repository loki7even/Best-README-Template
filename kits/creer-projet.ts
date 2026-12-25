// Crée un nouveau projet depuis un kit de Best-README-Template, ou une icône propre.
// Node 22.18 ou plus (TypeScript lancé directement). Aucune dépendance.
//
//   node kits/creer-projet.ts <kit> <dossier> --nom "Mon projet" [--id mon-projet] [--port 5210] [--couleur "#38bdf8"]
//     kits : site-statique, next-supabase, site-supabase-admin
//   node kits/creer-projet.ts icone "Mon projet" <fichier.svg> [--couleur "#38bdf8"]
//   node kits/creer-projet.ts verifier-icones <dossier>   (icônes Tauri identiques entre logiciels voisins)
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("..", import.meta.url));

// Fichiers du modèle repris tels quels dans un projet créé depuis un kit (le kit apporte le reste)
const FICHIERS_MODELE = [
  ".claude",
  ".github",
  ".editorconfig",
  ".gitignore",
  ".nvmrc",
  ".env.example",
  "AGENTS.md",
  "CONTRIBUTING.md",
  "REVIEW.md",
  "SECURITY.md",
  "docs/lecons-projets.md",
  "docs/maintenance-dependances.md",
  "docs/quota-github-actions.md",
  "docs/outils-audit.md",
  "docs/ftp-sftp-filezilla.md",
  "docs/plans/README.md",
];

const EXTENSIONS_TEXTE = /\.(md|json|ts|tsx|mjs|css|html|txt|yml|yaml|svg|toml|rs|sql)$|^\.htaccess$|^\.gitignore$|^\.env\.example$/;

/** Kits qui produisent un projet complet (logiciel-tauri n'apporte qu'un module). */
export const KITS = ["site-statique", "next-supabase", "site-supabase-admin"] as const;
export type Kit = (typeof KITS)[number];

export function versId(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Teinte stable tirée du nom : deux projets différents n'ont presque jamais la même couleur. */
export function couleurDuNom(nom: string): string {
  const h = createHash("sha256").update(nom).digest();
  const teinte = ((h[0] ?? 0) * 256 + (h[1] ?? 0)) % 360;
  return hslVersHex(teinte, 75, 60);
}

function hslVersHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Initiales du projet (deux lettres au plus). */
export function initiales(nom: string): string {
  const mots = nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^A-Za-z0-9]+/).filter(Boolean);
  const lettres = mots.length >= 2 ? (mots[0]![0]! + mots[1]![0]!) : (mots[0] ?? "?").slice(0, 2);
  return lettres.toUpperCase();
}

/** Icône SVG carrée, propre au projet (initiales sur un dégradé de sa couleur). Accepté par `npx tauri icon`. */
export function icone(nom: string, couleur = couleurDuNom(nom)): string {
  const txt = initiales(nom).replace(/[<&>"]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <title>${nom.replace(/[<&>"]/g, "")}</title>
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${couleur}"/>
      <stop offset="1" stop-color="#0b1020"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#g)"/>
  <text x="256" y="256" dy="0.35em" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="${txt.length > 1 ? 220 : 280}" font-weight="800" fill="#ffffff">${txt}</text>
</svg>
`;
}

function fichiers(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === "node_modules" || f === "target" || f === "dist" ? [] : fichiers(p);
    return [p];
  });
}

function remplacer(texte: string, valeurs: Record<string, string>): string {
  return Object.entries(valeurs).reduce((t, [k, v]) => t.replaceAll(`__${k}__`, v), texte);
}

// Contrôles partagés (source unique : kits/controles), recopiés dans chaque projet : [source, destination]
const CONTROLES: [string, string][] = [
  ["verifier-pieges.ts", "scripts/verifier-pieges.ts"],
  ["lefthook.yml", "lefthook.yml"],
  ["verifier-site/playwright.config.ts", "playwright.config.ts"],
  ["verifier-site/verifier-site.pw.ts", "e2e/verifier-site.pw.ts"],
  ["verifier-site/routes.ts", "e2e/routes.ts"],
  ["verifier-site/servir.ts", "e2e/servir.ts"],
];

export function copierControles(cible: string): string[] {
  for (const [src, dest] of CONTROLES) {
    mkdirSync(dirname(join(cible, dest)), { recursive: true });
    cpSync(join(RACINE, "kits", "controles", src), join(cible, dest));
  }
  return CONTROLES.map(([, dest]) => dest);
}

export type Options = { nom: string; id?: string; port?: string; couleur?: string; date?: string };

/** Compatibilité : ancien nom. */
export function creerSiteStatique(cible: string, o: Options): string[] {
  return creerProjet("site-statique", cible, o);
}

export function creerProjet(kitNom: Kit, cible: string, o: Options): string[] {
  const id = o.id ?? versId(o.nom);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error(`identifiant invalide : ${id} (kebab-case attendu)`);
  if (existsSync(join(cible, "package.json"))) throw new Error(`${cible} contient déjà un package.json : le kit sert aux nouveaux projets`);
  const valeurs = {
    NOM: o.nom,
    ID: id,
    PORT: o.port ?? "5210",
    COULEUR: o.couleur ?? couleurDuNom(o.nom),
    DATE: o.date ?? new Date().toLocaleDateString("fr-FR"),
  };
  mkdirSync(cible, { recursive: true });
  const ecrits: string[] = [];

  for (const f of FICHIERS_MODELE) {
    const src = join(RACINE, f);
    if (!existsSync(src)) continue;
    // Le workflow Kits ne concerne que ce dépôt
    cpSync(src, join(cible, f), { recursive: true, filter: (p) => !p.endsWith("kits.yml") });
    ecrits.push(f);
  }
  // Le lien de sécurité des issues pointe vers le nouveau dépôt
  const config = join(cible, ".github/ISSUE_TEMPLATE/config.yml");
  if (existsSync(config)) writeFileSync(config, readFileSync(config, "utf8").replaceAll("Best-README-Template", id));

  const kit = join(RACINE, "kits", kitNom);
  for (const src of fichiers(kit)) {
    const rel = relative(kit, src);
    const dest = join(cible, rel);
    mkdirSync(dirname(dest), { recursive: true });
    const nomFichier = rel.split(/[\\/]/).pop() ?? "";
    if (EXTENSIONS_TEXTE.test(nomFichier)) writeFileSync(dest, remplacer(readFileSync(src, "utf8"), valeurs));
    else cpSync(src, dest);
    ecrits.push(rel);
  }
  ecrits.push(...copierControles(cible));
  // Icône propre au projet, à la place de celle du kit
  writeFileSync(join(cible, "public", "icon.svg"), icone(o.nom, valeurs.COULEUR));
  return ecrits;
}

/** Icônes Tauri identiques dans des dossiers voisins (src-tauri/icons/icon.png) : KZ Monteur avait celle de Sentinelle. */
export function iconesEnDouble(racine: string): string[][] {
  const parEmpreinte = new Map<string, string[]>();
  for (const d of readdirSync(racine)) {
    const icon = join(racine, d, "src-tauri", "icons", "icon.png");
    if (!existsSync(icon)) continue;
    const h = createHash("sha256").update(readFileSync(icon)).digest("hex");
    parEmpreinte.set(h, [...(parEmpreinte.get(h) ?? []), d]);
  }
  return [...parEmpreinte.values()].filter((l) => l.length > 1);
}

function option(args: string[], nom: string): string | undefined {
  const i = args.indexOf(`--${nom}`);
  return i >= 0 ? args[i + 1] : undefined;
}

function main(args: string[]) {
  const [commande, a, b] = args;
  if (KITS.includes(commande as Kit) && a) {
    const nom = option(args, "nom");
    if (!nom) throw new Error('--nom "Nom du projet" est obligatoire');
    creerProjet(commande as Kit, a, { nom, id: option(args, "id"), port: option(args, "port"), couleur: option(args, "couleur") });
    console.log(`Projet créé dans ${a}. Ensuite :
  cd ${a}
  git init               # si le dossier n'est pas déjà un clone : lefthook installe ses hooks dans .git
  npm install            # crée package-lock.json (la CI en a besoin) et installe les hooks git
  npm run lint && npm test && npm run build${commande === "site-statique" ? "" : "\n  cp .env.example .env.local   # puis remplir (Supabase) ; le site démarre aussi sans"}
  npx playwright install chromium && npm run verifier-site   # une fois par PC, puis avant chaque PR qui touche les pages
  Remplir les [crochets] de CLAUDE.md, docs/projet.md et docs/plan.md, puis commiter sur une branche et ouvrir la PR.
  Ajouter la ligne du projet au registre de LOUDEVIA/docs/README.md (petite PR séparée).`);
  } else if (commande === "icone" && a && b) {
    writeFileSync(b, icone(a, option(args, "couleur")));
    console.log(`${b} écrit. Logiciel Tauri : npx tauri icon ${b}`);
  } else if (commande === "verifier-icones" && a) {
    const doubles = iconesEnDouble(a);
    for (const d of doubles) console.error(`Même icône : ${d.join(", ")}`);
    if (doubles.length) process.exit(1);
    console.log("Chaque logiciel a sa propre icône.");
  } else {
    console.error(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(0, 8).join("\n"));
    process.exit(2);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(`Erreur : ${(e as Error).message}`);
    process.exit(1);
  }
}
