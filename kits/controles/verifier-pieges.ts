// Contrôle des pièges déjà rencontrés sur les projets de Lounes, sans IA : zéro token, zéro minute Actions.
// Fichier partagé par tous les kits de Best-README-Template (source : kits/controles/verifier-pieges.ts),
// recopié dans chaque projet en scripts/verifier-pieges.ts et lancé par `npm run lint` et par lefthook.
// Node 22.18 ou plus (TypeScript lancé directement). Aucune dépendance.
//
//   node scripts/verifier-pieges.ts [racine] [--fichiers a.ts b.ts …] [--json]
//
// Chaque message dit la cause, puis le correctif : il est écrit pour être corrigé par un agent sans autre contexte.
// Exception voulue : commentaire `pieges-ignorer: <regle> raison` sur la ligne ou juste au-dessus.
// Réglages du projet (facultatif) : pieges.config.json à la racine, voir kits/controles/README.md.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

export type Probleme = { fichier: string; ligne: number; message: string; regle?: string };

export type Reglages = {
  /** Préfixes de chemins à ne pas contrôler (fixtures, code tiers recopié). */
  ignorer?: string[];
  /** Identifiants de règles à couper pour ce projet. */
  desactiver?: string[];
  /** Variables d'environnement fournies par l'hébergeur, à ne pas exiger dans .env.example. */
  envIgnorees?: string[];
};

// Tests : leurs exemples de mauvais code ne comptent que pour les secrets
const TEST = /(^|\/)(tests?|__tests__|e2e)\/|\.(test|spec)\.[jt]sx?$/;

const lineOf = (text: string, index: number) => text.slice(0, index).split("\n").length;

const pb = (regle: string, fichier: string, ligne: number, message: string): Probleme => ({ regle, fichier, ligne, message });

/** Vrai si la ligne (ou celle du dessus) porte `pieges-ignorer: <regle>`. */
export function ignoreSurLigne(texte: string, ligne: number, regle: string): boolean {
  const lignes = texte.split("\n");
  const re = new RegExp(`pieges-ignorer\\s*:\\s*([\\w-]+\\s*,\\s*)*${regle}\\b`);
  return [lignes[ligne - 1], lignes[ligne - 2]].some((l) => l !== undefined && re.test(l));
}

/** Efface les commentaires JS/TS (mêmes positions, mêmes numéros de ligne). */
function sansCommentairesJs(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, " "));
}

// ---------------------------------------------------------------------------------------------
// CSS (Tailwind 4)
// ---------------------------------------------------------------------------------------------

// At-rules qui ne posent aucune règle hors couche (Tailwind 4 et CSS standard)
const AT_RULES_SURES = ["@import", "@theme", "@layer", "@utility", "@keyframes", "@font-face", "@custom-variant", "@variant", "@plugin", "@source", "@config", "@property", "@charset", "@reference"];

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
    .map((b) =>
      pb(
        "css-hors-couche",
        fichier,
        lineOf(css, b.start),
        `« ${b.prelude.replace(/\s+/g, " ").slice(0, 60)} » est hors couche et passe devant les utilitaires Tailwind 4 (vu sur Tehei, Loudevia Games). Correctif : le mettre dans @layer base ou @layer components, ou écrire /* hors-couche: raison */ juste avant.`,
      ),
    );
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
    .map((r) =>
      pb(
        "fond-html-body",
        fichier,
        lineOf(css, r.start),
        "Fond déclaré sur html et sur body : les calques en z-index négatif passent dessous et disparaissent (vu sur Loudevia Games). Correctif : garder le fond sur html seulement, ou écrire /* fond-body: raison */ juste avant.",
      ),
    );
}

// ---------------------------------------------------------------------------------------------
// React
// ---------------------------------------------------------------------------------------------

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
  const src = sansCommentairesJs(source);
  const out: Probleme[] = [];
  for (const m of src.matchAll(/\buse\w*Store\s*\(/g)) {
    const arg = entreParentheses(src, m.index + m[0].length - 1);
    const arrow = arg.indexOf("=>");
    if (arrow < 0) continue;
    const body = arg.slice(arrow + 2).trim();
    const cree = /^[[({]/.test(body) || /\.(map|filter|slice|concat|flatMap|toSorted|toReversed|sort)\s*\(|Object\.(keys|values|entries|fromEntries|assign)\s*\(|\bnew\s+\w|\.\.\./.test(body);
    if (cree) {
      out.push(
        pb(
          "selecteur-instable",
          fichier,
          lineOf(src, m.index),
          `Le sélecteur « ${body.replace(/\s+/g, " ").slice(0, 50)} » crée une valeur à chaque lecture : boucle de rendus, page blanche, erreur React 185 (vu sur Loudevia Games). Correctif : lire la valeur stockée dans le sélecteur, puis la transformer après (ou useMemo).`,
        ),
      );
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Privé par défaut
// ---------------------------------------------------------------------------------------------

/** Page privée par défaut : noindex tant que Lounes n'a pas demandé la mise en public. */
export function noindexAbsent(fichier: string, html: string): Probleme[] {
  if (/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(html) || /public-demande\s*:/.test(html)) return [];
  return [
    pb(
      "noindex-absent",
      fichier,
      1,
      'Balise <meta name="robots" content="noindex, nofollow"> absente : toute page est privée tant que Lounes n\'a pas demandé de la publier. Correctif : ajouter la balise dans <head> ; si Lounes a demandé le public, écrire <!-- public-demande: date --> à la place.',
    ),
  ];
}

/** Vrai si un fichier Next.js (layout ou page) pose robots noindex dans ses métadonnées. */
function metadonneesNoindex(source: string): boolean {
  return /robots\s*:\s*\{[^}]*\bindex\s*:\s*false/.test(source) || /robots\s*:\s*["'`][^"'`]*noindex/.test(source) || /public-demande\s*:/.test(source);
}

/**
 * Next.js (app router) : chaque page est privée par défaut. Le plus simple est `robots: { index: false }`
 * dans le layout racine ; sinon chaque page doit le poser elle-même.
 */
export function noindexNext(fichiersApp: { fichier: string; source: string }[]): Probleme[] {
  const racines = fichiersApp.filter((f) => /^(src\/)?app\/layout\.(t|j)sx?$/.test(f.fichier));
  if (racines.some((f) => metadonneesNoindex(f.source))) return [];
  return fichiersApp
    .filter((f) => /(^|\/)page\.(t|j)sx?$/.test(f.fichier) && /^(src\/)?app\//.test(f.fichier))
    .filter((f) => !metadonneesNoindex(f.source))
    .map((f) =>
      pb(
        "noindex-absent",
        f.fichier,
        1,
        "Page Next.js indexable : ni le layout racine ni la page ne posent robots noindex, alors que toute page est privée par défaut. Correctif : `export const metadata = { robots: { index: false, follow: false } }` dans app/layout.tsx (ou dans la page) ; si Lounes a demandé le public, écrire // public-demande: date dans la page.",
      ),
    );
}

/** Icône du kit laissée en place : KZ Monteur est sorti avec l'icône de Sentinelle à force de copier. */
export function iconeDuKit(fichier: string, svg: string): Probleme[] {
  return svg.includes("data-kit-modele")
    ? [pb("icone-du-kit", fichier, 1, "Icône du kit laissée en place : le projet s'affichera avec l'icône d'un autre (vu sur KZ Monteur). Correctif : node kits/creer-projet.ts icone \"Nom\" public/icon.svg, ou dessiner la sienne.")]
    : [];
}

// ---------------------------------------------------------------------------------------------
// Secrets et clés serveur
// ---------------------------------------------------------------------------------------------

const MOTIFS_SECRETS: { nom: string; re: RegExp; revoquer: string }[] = [
  { nom: "clé API Claude", re: /\bsk-ant-(?:api|admin)\d{2}-[A-Za-z0-9_-]{20,}/g, revoquer: "dans la console Claude (Settings, API keys)" },
  { nom: "clé Stripe secrète", re: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}/g, revoquer: "dans le tableau de bord Stripe (Développeurs, Clés API)" },
  { nom: "secret de webhook Stripe", re: /\bwhsec_[A-Za-z0-9]{24,}/g, revoquer: "dans le tableau de bord Stripe (Webhooks)" },
  { nom: "clé Resend", re: /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/g, revoquer: "dans Resend (API Keys)" },
  { nom: "clé secrète Supabase", re: /\bsb_secret_[A-Za-z0-9_-]{20,}/g, revoquer: "dans Supabase (Project Settings, API Keys)" },
  { nom: "jeton GitHub", re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})/g, revoquer: "dans GitHub (Settings, Developer settings, Tokens)" },
  { nom: "clé AWS", re: /\bAKIA[0-9A-Z]{16}\b/g, revoquer: "dans la console AWS (IAM)" },
  { nom: "clé Google", re: /\bAIza[0-9A-Za-z_-]{35}\b/g, revoquer: "dans la console Google Cloud (Identifiants)" },
  { nom: "clé privée", re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY-----/g, revoquer: "là où elle a été créée, puis en générer une nouvelle" },
  {
    nom: "mot de passe d'hébergeur",
    re: /\b(?:FTP|SFTP|OVH|IONOS|SSH)_?[A-Z_]*(?:PASS|PASSWORD|MDP|SECRET)\b["']?[ \t]*[:=][ \t]*["']?(?![$<{[]|\*{3}|x{3}|\.\.\.)[^\s"'#]{6,}/gi,
    revoquer: "chez l'hébergeur (espace client OVH ou Ionos)",
  },
];

/** Payload d'un JWT, ou null. */
function payloadJwt(jwt: string): Record<string, unknown> | null {
  try {
    const p = jwt.split(".")[1] ?? "";
    return JSON.parse(Buffer.from(p.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
  } catch {
    return null;
  }
}

/** Secret écrit en clair dans un fichier suivi par git (code, doc, workflow, .env.example). */
export function secretsCommites(fichier: string, texte: string): Probleme[] {
  const out: Probleme[] = [];
  const signaler = (index: number, nom: string, revoquer: string) => {
    const ligne = lineOf(texte, index);
    if (ignoreSurLigne(texte, ligne, "secret-commite")) return;
    out.push(
      pb(
        "secret-commite",
        fichier,
        ligne,
        `Secret écrit en clair dans un fichier commité (${nom}) : il reste lisible dans l'historique git même après suppression. Correctif : le révoquer ${revoquer}, en créer un nouveau, le mettre dans .env.local (ignoré) et dans les secrets GitHub ou de l'hébergeur, et ne laisser que le nom de la variable dans .env.example.`,
      ),
    );
  };
  for (const m of MOTIFS_SECRETS) for (const r of texte.matchAll(m.re)) signaler(r.index, m.nom, m.revoquer);
  // Clé Supabase service_role (ancien format JWT) : on lit le rôle dans le jeton
  for (const r of texte.matchAll(/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g)) {
    if (payloadJwt(r[0])?.role === "service_role") signaler(r.index, "clé Supabase service_role", "dans Supabase (Project Settings, API Keys, rotation des clés JWT)");
  }
  return out;
}

/** Fichier qui ne doit jamais être suivi par git, quel que soit son contenu. */
export function fichierSecret(fichier: string, texte = ""): Probleme[] {
  const nom = basename(fichier);
  // .env suivi volontairement (valeurs publiques par conception, LOUDEVIA) : pieges-ignorer en tête de fichier
  if (/pieges-ignorer\s*:\s*secret-commite/.test(texte.split("\n").slice(0, 5).join("\n"))) return [];
  const env = /^\.env(\..+)?$/.test(nom) && !/^\.env\.(example|sample|template)$/.test(nom);
  const cle = /\.(pem|p12|pfx|jks|keystore)$/i.test(nom) || /^id_(rsa|ed25519|ecdsa)$/.test(nom) || /^service-account.*\.json$/i.test(nom);
  if (!env && !cle) return [];
  return [
    pb(
      "secret-commite",
      fichier,
      1,
      `${nom} est suivi par git alors qu'il contient des secrets (${env ? "variables d'environnement" : "clé ou certificat"}). Correctif : git rm --cached ${fichier}, vérifier qu'il est couvert par .gitignore, puis révoquer et remplacer chaque secret qu'il contenait (ils restent dans l'historique).`,
    ),
  ];
}

// Noms qui désignent une valeur secrète quand ils suivent un préfixe public
const NOM_SECRET = /(SERVICE_ROLE|SECRET|PRIVATE|PASSWORD|PASSWD|MDP|ANTHROPIC|CLAUDE_API|OPENAI|RESEND|SMTP|DATABASE_URL|DB_URL|WEBHOOK|ACCESS_TOKEN|AUTH_TOKEN|ADMIN_KEY|_SK$|STRIPE_SK)/;
const NOM_PUBLIC_OK = /(PUBLISHABLE|ANON_KEY|_PK$|SITE_KEY|PUBLIC_KEY)/;
// Clés serveur connues, jamais lisibles par du code qui part dans le navigateur
const CLES_SERVEUR = /\b(SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY|SERVICE_ROLE_KEY|STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|ANTHROPIC_API_KEY|CLAUDE_API_KEY|RESEND_API_KEY|OPENAI_API_KEY)\b/g;

/** Variable publique (VITE_, NEXT_PUBLIC_, EXPO_PUBLIC_) dont le nom désigne un secret. */
export function clePublique(fichier: string, texte: string): Probleme[] {
  const out: Probleme[] = [];
  for (const m of texte.matchAll(/\b(VITE_|NEXT_PUBLIC_|EXPO_PUBLIC_)([A-Z0-9_]+)\b/g)) {
    const reste = m[2] ?? "";
    if (!NOM_SECRET.test(reste) || NOM_PUBLIC_OK.test(reste)) continue;
    const ligne = lineOf(texte, m.index);
    if (ignoreSurLigne(texte, ligne, "cle-serveur-exposee")) continue;
    out.push(
      pb(
        "cle-serveur-exposee",
        fichier,
        ligne,
        `${m[0]} : le préfixe ${m[1]} recopie la valeur dans le JavaScript envoyé au navigateur, or ce nom désigne un secret. Correctif : retirer le préfixe (${reste}), ne lire la variable que côté serveur (Edge Function, route API, script de build), et révoquer la clé si elle a déjà été publiée.`,
      ),
    );
  }
  return out;
}

/** Code qui part dans le navigateur et qui lit une clé serveur. */
export function cleServeurCoteClient(fichier: string, source: string): Probleme[] {
  const src = sansCommentairesJs(source);
  const out: Probleme[] = [];
  for (const m of src.matchAll(CLES_SERVEUR)) {
    const ligne = lineOf(src, m.index);
    if (ignoreSurLigne(source, ligne, "cle-serveur-exposee")) continue;
    out.push(
      pb(
        "cle-serveur-exposee",
        fichier,
        ligne,
        `${m[1]} est lue dans du code client (fichier "use client" ou sous src/ d'un site Vite) : la clé finirait dans le navigateur, ou vaut undefined et masque l'erreur. Correctif : déplacer l'appel dans une Edge Function, une route API ou un fichier serveur (*.server.ts, src/server/), et n'utiliser côté client que la clé publique (anon ou publishable).`,
      ),
    );
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// GitHub Actions
// ---------------------------------------------------------------------------------------------

type LigneYaml = { n: number; indent: number; texte: string };

function lignesYaml(yaml: string): LigneYaml[] {
  return yaml
    .split("\n")
    .map((l, i) => ({ n: i + 1, indent: l.length - l.trimStart().length, texte: l.replace(/\s+#.*$/, "").trim() }))
    .filter((l) => l.texte !== "" && !l.texte.startsWith("#"));
}

/** Lignes enfants (plus indentées) de la ligne d'indice i. */
function enfants(lignes: LigneYaml[], i: number): LigneYaml[] {
  const base = lignes[i]!.indent;
  const out: LigneYaml[] = [];
  for (let j = i + 1; j < lignes.length && lignes[j]!.indent > base; j++) out.push(lignes[j]!);
  return out;
}

/** Clés directes d'un bloc (premier niveau d'indentation des enfants). */
function clesDirectes(bloc: LigneYaml[]): { cle: string; valeur: string; idx: number }[] {
  if (!bloc.length) return [];
  const niveau = Math.min(...bloc.map((l) => l.indent));
  return bloc
    .map((l, idx) => ({ l, idx }))
    .filter(({ l }) => l.indent === niveau && /^["']?[\w.-]+["']?\s*:/.test(l.texte))
    .map(({ l, idx }) => {
      const [cle, ...v] = l.texte.split(":");
      return { cle: cle!.replace(/["']/g, "").trim(), valeur: v.join(":").trim(), idx };
    });
}

/**
 * Workflow qui consomme le quota partagé sans demande : déclencheur push sur main (ou toutes branches) ou schedule,
 * job sans timeout-minutes, machine Windows ou macOS hors workflow_dispatch. Vu sur LOUDEVIA (quota épuisé en novembre 2026).
 */
export function workflowActions(fichier: string, yaml: string): Probleme[] {
  const lignes = lignesYaml(yaml);
  const out: Probleme[] = [];
  const signaler = (ligne: number, message: string) => {
    if (!ignoreSurLigne(yaml, ligne, "workflow-actions")) out.push(pb("workflow-actions", fichier, ligne, message));
  };

  // Déclencheurs
  const iOn = lignes.findIndex((l) => l.indent === 0 && /^["']?(on|true)["']?\s*:/.test(l.texte));
  const declencheurs = new Map<string, { n: number; bloc: LigneYaml[] }>();
  if (iOn >= 0) {
    const valeur = lignes[iOn]!.texte.replace(/^["']?(on|true)["']?\s*:/, "").trim();
    if (valeur) {
      for (const d of valeur.replace(/[[\]]/g, "").split(",").map((s) => s.trim()).filter(Boolean)) declencheurs.set(d, { n: lignes[iOn]!.n, bloc: [] });
    } else {
      const bloc = enfants(lignes, iOn);
      for (const c of clesDirectes(bloc)) {
        const debut = lignes.indexOf(bloc[c.idx]!);
        declencheurs.set(c.cle, { n: bloc[c.idx]!.n, bloc: enfants(lignes, debut) });
      }
    }
  }
  const push = declencheurs.get("push");
  if (push) {
    const texte = push.bloc.map((l) => l.texte).join("\n");
    const aBranches = /(^|\n)branches(-ignore)?\s*:/.test(texte);
    const tagsSeuls = /(^|\n)tags\s*:/.test(texte) && !aBranches;
    // branches-ignore qui exclut main : le workflow ne tourne jamais à la fusion (captures sur branche de travail, LOUDEVIA)
    const ignore = /(^|\n)branches-ignore\s*:/.test(texte);
    const principale = ignore ? !/\b(main|master)\b/.test(texte) : /\b(main|master)\b|["']?\*\*?["']?/.test(texte.split(/\n(?=tags|paths)/)[0] ?? "");
    if (!tagsSeuls && (!aBranches || principale)) {
      signaler(
        push.n,
        "Déclencheur push sur main (ou sur toutes les branches) : le workflow tourne à chaque fusion et consomme le quota de minutes partagé entre tous les dépôts privés, alors que la PR est déjà vérifiée. Correctif : pull_request pour les contrôles, workflow_dispatch pour publier (tout déploiement à la demande, docs/quota-github-actions.md). Exception voulue : # pieges-ignorer: workflow-actions raison.",
      );
    }
  }
  const schedule = declencheurs.get("schedule");
  if (schedule) {
    signaler(schedule.n, "Déclencheur schedule : une tâche planifiée consomme des minutes chaque jour, même sans changement. Correctif : workflow_dispatch (lancement à la demande) ; une tâche planifiée demande l'accord de Lounes (# pieges-ignorer: workflow-actions accord du AAAA-MM-JJ).");
  }
  const surDemandeSeulement = declencheurs.size > 0 && [...declencheurs.keys()].every((d) => d === "workflow_dispatch" || d === "workflow_call");

  // Jobs
  const iJobs = lignes.findIndex((l) => l.indent === 0 && /^jobs\s*:/.test(l.texte));
  if (iJobs >= 0) {
    const bloc = enfants(lignes, iJobs);
    for (const c of clesDirectes(bloc)) {
      const debut = lignes.indexOf(bloc[c.idx]!);
      const job = enfants(lignes, debut);
      const directes = clesDirectes(job).map((k) => k.cle);
      const n = bloc[c.idx]!.n;
      if (directes.includes("uses")) continue; // workflow réutilisable : timeout-minutes y est interdit
      if (!directes.includes("timeout-minutes")) {
        signaler(n, `Job « ${c.cle} » sans timeout-minutes : un job bloqué tourne jusqu'à 6 heures et peut vider le quota de minutes partagé. Correctif : ajouter timeout-minutes: 10 (ou la durée normale du job plus une marge) au niveau du job.`);
      }
      const texteJob = job.map((l) => l.texte).join("\n");
      // Job gardé par `if: github.event_name == 'workflow_dispatch'` : lancé à la demande seulement
      const siDemande = clesDirectes(job).some((k) => k.cle === "if" && /workflow_dispatch/.test(k.valeur));
      if (/\b(windows|macos)-(latest|\d[\w.-]*)/i.test(texteJob) && !surDemandeSeulement && !siDemande) {
        signaler(n, `Job « ${c.cle} » sur Windows ou macOS hors lancement à la demande : ces minutes comptent double (Windows) ou dix fois (macOS) ; ce sont elles qui ont épuisé le quota de LOUDEVIA. Correctif : ne garder que workflow_dispatch comme déclencheur de ce workflow, ou garder le job par if: github.event_name == 'workflow_dispatch', ou construire sur le PC.`);
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Variables d'environnement
// ---------------------------------------------------------------------------------------------

const ENV_TOUJOURS_LA = new Set([
  ...["MODE", "DEV", "PROD", "SSR", "BASE_URL", "NODE_ENV", "CI", "NEXT_RUNTIME", "PORT"],
  // Variables du système (Windows, macOS, Linux), lues par les logiciels de bureau
  ...["HOME", "PATH", "TZ", "PWD", "TMPDIR", "TEMP", "TMP", "SHELL", "LANG", "USER", "USERNAME", "HOSTNAME", "COMPUTERNAME", "USERPROFILE", "APPDATA", "LOCALAPPDATA", "PROGRAMDATA", "PROGRAMFILES", "SYSTEMROOT", "WINDIR"],
  ...["XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_CACHE_HOME", "XDG_RUNTIME_DIR"],
]);
// Variables d'outils (CI, hooks, verifier-site), pas de réglage du projet
const ENV_PREFIXES_FOURNIS = /^(GITHUB_|RUNNER_|VERCEL_|npm_|LEFTHOOK|PLAYWRIGHT_|TAURI_|EAS_|EXPO_OS|VERIFIER_SITE_|CHROMIUM_PATH$)/;
// Variables injectées par Supabase dans les Edge Functions
const ENV_SUPABASE = new Set(["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_DB_URL", "SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_SECRET_KEYS", "SUPABASE_JWKS"]);

/** Noms de variables lus par un fichier de code, avec leur ligne. */
export function variablesLues(source: string): { nom: string; ligne: number }[] {
  const src = sansCommentairesJs(source);
  const out: { nom: string; ligne: number }[] = [];
  const motifs = [
    /\bimport\.meta\.env\.([A-Z_][A-Z0-9_]*)/g,
    /\bprocess\.env\.([A-Z_][A-Z0-9_]*)/g,
    /\bprocess\.env\[\s*["']([A-Z_][A-Z0-9_]*)["']\s*\]/g,
    /\bDeno\.env\.get\(\s*["']([A-Z_][A-Z0-9_]*)["']\s*\)/g,
    /\b(?:std::)?env::var\(\s*"([A-Z_][A-Z0-9_]*)"\s*\)/g,
  ];
  for (const re of motifs) for (const m of src.matchAll(re)) out.push({ nom: m[1]!, ligne: lineOf(src, m.index) });
  return out;
}

/** Noms déclarés dans .env.example (lignes commentées comprises, comme dans le modèle). */
export function variablesExemple(texte: string): Set<string> {
  return new Set([...texte.matchAll(/^\s*#?\s*(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=/gm)].map((m) => m[1]!));
}

/**
 * `exemple` : contenu du .env.example, ou fonction qui renvoie celui du dossier le plus proche du fichier
 * (dépôt à plusieurs projets : chaque sous-projet a le sien). null : pas de .env.example.
 */
export function envAbsentes(
  fichiersCode: { fichier: string; source: string }[],
  exemple: string | null | ((fichier: string) => { chemin: string; texte: string } | null),
  ignorees: string[] = [],
): Probleme[] {
  const trouver = typeof exemple === "function" ? exemple : () => (exemple === null ? null : { chemin: ".env.example", texte: exemple });
  const deja = new Set<string>();
  const out: Probleme[] = [];
  for (const { fichier, source } of fichiersCode) {
    if (TEST.test(fichier)) continue;
    const ex = trouver(fichier);
    const connues = variablesExemple(ex?.texte ?? "");
    const edge = /(^|\/)supabase\/functions\//.test(fichier);
    for (const v of variablesLues(source)) {
      const cle = `${ex?.chemin ?? ""}:${v.nom}`;
      if (connues.has(v.nom) || deja.has(cle) || ignorees.includes(v.nom) || ENV_TOUJOURS_LA.has(v.nom) || ENV_PREFIXES_FOURNIS.test(v.nom)) continue;
      if (edge && ENV_SUPABASE.has(v.nom)) continue;
      if (ignoreSurLigne(source, v.ligne, "env-absente")) continue;
      deja.add(cle);
      out.push(
        pb(
          "env-absente",
          fichier,
          v.ligne,
          `${v.nom} est lue ici mais absente de ${ex?.chemin ?? ".env.example (fichier introuvable)"} : la personne qui clone le projet ne saura pas qu'il faut la fournir. Correctif : ajouter la ligne « ${v.nom}= » sans valeur dans ${ex?.chemin ?? ".env.example"}, avec un commentaire qui dit où trouver la valeur.`,
        ),
      );
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Modèles Claude
// ---------------------------------------------------------------------------------------------

// Source : platform.claude.com/docs/en/about-claude/model-deprecations, lue le 24 décembre 2026
// pieges-ignorer: modele-claude (liste des modèles retirés)
const MODELES_RETIRES: RegExp[] = [/^claude-(instant|1|2)([.-]|$)/, /^claude-3-/, /^claude-opus-4(-0|-1)?(-\d{8})?$/, /^claude-sonnet-4(-0|-5)?(-\d{8})?$/];
const MODELES_DEPRECIES: [RegExp, string][] = [
  // pieges-ignorer: modele-claude (liste des modèles dépréciés)
  [/^claude-opus-4-5(-\d{8})?$/, "retrait prévu le 22 janvier 2027"],
  // pieges-ignorer: modele-claude
  [/^claude-mythos-preview/, "retrait à une date à annoncer"],
];
const RE_MODELE = /\bclaude-(?:opus|sonnet|haiku|fable|mythos|instant|[0-9])[a-z0-9.-]*[a-z0-9]/g;
const PRAGMA_SOURCE = /(\/\/|\/\*|#|<!--)[!/*]?\s*modeles-claude\s*:\s*source unique/;

/**
 * Nom de modèle Claude écrit en dur à plusieurs endroits (un changement de modèle en oublie un),
 * ou modèle retiré (l'appel échoue). La constante unique porte le commentaire `modeles-claude: source unique`.
 */
export function modelesClaude(fichiersCode: { fichier: string; source: string }[], groupeDe: (fichier: string) => string = () => ""): Probleme[] {
  // Un dépôt à plusieurs projets (ou deux langages) a une constante par projet et par langage
  const groupes = new Map<string, { fichier: string; source: string }[]>();
  for (const f of fichiersCode) {
    const g = `${groupeDe(f.fichier)}|${/\.rs$/.test(f.fichier) ? "rust" : "js"}`;
    groupes.set(g, [...(groupes.get(g) ?? []), f]);
  }
  return [...groupes.values()].flatMap((g) => modelesClaudeGroupe(g));
}

function modelesClaudeGroupe(fichiersCode: { fichier: string; source: string }[]): Probleme[] {
  const occurrences: { fichier: string; ligne: number; id: string; source: string }[] = [];
  const sources = new Set<string>();
  for (const { fichier, source } of fichiersCode) {
    if (PRAGMA_SOURCE.test(source)) sources.add(fichier);
    const src = sansCommentairesJs(source);
    for (const m of src.matchAll(RE_MODELE)) occurrences.push({ fichier, ligne: lineOf(src, m.index), id: m[0], source });
  }
  const out: Probleme[] = [];
  const actuel = (id: string) => !MODELES_RETIRES.some((re) => re.test(id)) && !MODELES_DEPRECIES.some(([re]) => re.test(id));
  const fichiersAvec = new Set(occurrences.filter((o) => actuel(o.id.replace(/-latest$/, ""))).map((o) => o.fichier));
  for (const o of occurrences) {
    const id = o.id.replace(/-latest$/, "");
    const depr = MODELES_DEPRECIES.find(([re]) => re.test(id));
    if (MODELES_RETIRES.some((re) => re.test(id)) || depr) {
      if (!ignoreSurLigne(o.source, o.ligne, "modele-claude")) {
        out.push(pb("modele-claude", o.fichier, o.ligne, `Modèle ${o.id} ${depr ? `déprécié (${depr[1]})` : "retiré : l'API refuse l'appel"}. Correctif : passer au modèle actuel de la même gamme (vérifier la liste avec /claude-api ou la page model-deprecations), dans la constante unique.`));
      }
      continue;
    }
    const horsSource = sources.size > 0 ? !sources.has(o.fichier) : fichiersAvec.size > 1;
    if (horsSource && !ignoreSurLigne(o.source, o.ligne, "modele-claude")) {
      out.push(
        pb(
          "modele-claude",
          o.fichier,
          o.ligne,
          `Nom de modèle ${o.id} écrit en dur ${sources.size ? `hors de la constante unique (${[...sources].join(", ")})` : "dans plusieurs fichiers"} : un changement de modèle en oubliera un. Correctif : une seule constante exportée (par exemple src/lib/models.ts avec le commentaire « modeles-claude: source unique »), importée partout.`,
        ),
      );
    }
  }
  if (sources.size > 1) {
    for (const f of sources) out.push(pb("modele-claude", f, 1, `Plusieurs fichiers se disent « modeles-claude: source unique » (${[...sources].join(", ")}). Correctif : n'en garder qu'un et importer ses constantes dans les autres.`));
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Parcours du projet
// ---------------------------------------------------------------------------------------------

const DOSSIERS_EXCLUS = new Set(["node_modules", ".git", "dist", "dist-ssr", "build", "out", ".next", ".expo", ".vercel", "target", "coverage", "playwright-report", "test-results", ".turbo"]);
const BINAIRES = /\.(png|jpe?g|gif|webp|avif|ico|icns|bmp|tiff?|mp[34]|wav|ogg|webm|mov|woff2?|ttf|otf|eot|pdf|zip|gz|tgz|7z|rar|exe|dll|so|dylib|bin|wasm|lock|lockb|pptx|docx|xlsx)$/i;
const LOCKFILES = new Set(["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "bun.lockb", "Cargo.lock", "deno.lock"]);
const CODE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|vue|svelte|astro|rs)$/;

/** Fichiers suivis par git (et nouveaux non ignorés) ; à défaut, parcours du dossier. */
export function listerFichiers(root: string): string[] {
  try {
    const sortie = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });
    return [...new Set(sortie.split("\0").filter(Boolean))].filter((f) => existsSync(join(root, f))).filter((f) => !f.split("/").some((p) => DOSSIERS_EXCLUS.has(p)));
  } catch {
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) return DOSSIERS_EXCLUS.has(f) ? [] : walk(p);
        return [relative(root, p).split(sep).join("/")];
      });
    return walk(root);
  }
}

export function lireReglages(root: string): Reglages {
  const p = join(root, "pieges.config.json");
  if (!existsSync(p)) return {};
  return JSON.parse(readFileSync(p, "utf8")) as Reglages;
}

/** Vite (sans Next) : tout src/ part dans le navigateur, sauf ce qui est explicitement serveur. */
function estFichierClient(fichier: string, source: string, vite: boolean): boolean {
  if (/(^|\/)(server|api|supabase|scripts|tests?|e2e)\/|\.server\.[jt]sx?$|\.(test|spec)\.[jt]sx?$/.test(fichier)) return false;
  if (/^\s*["']use client["']/m.test(source.slice(0, 400))) return true;
  return vite && fichier.startsWith("src/") && /\.(ts|tsx|js|jsx|vue|svelte)$/.test(fichier);
}

export function verifier(root: string, reglages: Reglages = lireReglages(root)): Probleme[] {
  const ignorer = reglages.ignorer ?? [];
  const fichiers = listerFichiers(root)
    .filter((f) => !ignorer.some((p) => f === p || f.startsWith(p.endsWith("/") ? p : `${p}/`)))
    .filter((f) => !BINAIRES.test(f) && !LOCKFILES.has(basename(f)));
  const read = (f: string) => {
    const p = join(root, f);
    return statSync(p).size > 2_000_000 ? "" : readFileSync(p, "utf8");
  };
  const pkg = existsSync(join(root, "package.json")) ? read("package.json") : "";
  const vite = /"vite"\s*:/.test(pkg) && !/"next"\s*:/.test(pkg);
  const out: Probleme[] = [];
  const code: { fichier: string; source: string }[] = [];

  for (const f of fichiers) {
    const texte = read(f);
    out.push(...fichierSecret(f, texte));
    out.push(...secretsCommites(f, texte));
    const nom = basename(f);
    if (CODE.test(f) && TEST.test(f)) {
      // rien d'autre que les secrets
    } else if (CODE.test(f)) {
      code.push({ fichier: f, source: texte });
      out.push(...clePublique(f, texte));
      if (estFichierClient(f, texte, vite)) out.push(...cleServeurCoteClient(f, texte));
      if (/^src\//.test(f) && /\.(ts|tsx)$/.test(f)) out.push(...selecteurInstable(f, texte));
    } else if (/^\.env/.test(nom) || /\.(ya?ml|toml|json)$/.test(nom)) {
      out.push(...clePublique(f, texte));
    }
    if (/^\.github\/workflows\/[^/]+\.ya?ml$/.test(f)) out.push(...workflowActions(f, texte));
    if (/^src\/.*\.css$/.test(f)) out.push(...cssHorsCouche(f, texte), ...fondHtmlEtBody(f, texte));
    if (f === "public/icon.svg") out.push(...iconeDuKit(f, texte));
  }
  if (!/"next"\s*:/.test(pkg) && fichiers.includes("index.html")) out.push(...noindexAbsent("index.html", read("index.html")));
  out.push(...noindexNext(code.filter((c) => /^(src\/)?app\//.test(c.fichier))));
  // .env.example le plus proche de chaque fichier (un dépôt peut contenir plusieurs projets)
  const exemples = new Map(fichiers.filter((f) => basename(f) === ".env.example").map((f) => [f.slice(0, -".env.example".length), f]));
  const plusProche = (fichier: string) => {
    for (let d = fichier.slice(0, fichier.lastIndexOf("/") + 1); ; d = d.slice(0, d.slice(0, -1).lastIndexOf("/") + 1)) {
      const f = exemples.get(d);
      if (f) return { chemin: f, texte: read(f) };
      if (d === "") return null;
    }
  };
  out.push(...envAbsentes(code, plusProche, reglages.envIgnorees));
  // Projet d'un fichier : dossier parent le plus proche qui a un manifeste ; les Edge Functions forment un seul projet
  const racinesProjets = new Set(fichiers.filter((f) => /(^|\/)(package\.json|Cargo\.toml|deno\.json|pyproject\.toml)$/.test(f)).map((f) => f.slice(0, f.lastIndexOf("/") + 1)));
  const projetDe = (fichier: string) => {
    const edge = /^(.*\/)?supabase\/functions\//.exec(fichier);
    if (edge) return edge[0];
    for (let d = fichier.slice(0, fichier.lastIndexOf("/") + 1); d !== ""; d = d.slice(0, d.slice(0, -1).lastIndexOf("/") + 1)) if (racinesProjets.has(d)) return d;
    return "";
  };
  out.push(...modelesClaude(code, projetDe));

  const coupees = new Set(reglages.desactiver ?? []);
  return out.filter((p) => !p.regle || !coupees.has(p.regle));
}

function main(args: string[]) {
  const iF = args.indexOf("--fichiers");
  const cibles = iF >= 0 ? args.slice(iF + 1).filter((a) => !a.startsWith("--")) : null;
  const positionnels = (iF >= 0 ? args.slice(0, iF) : args).filter((a) => !a.startsWith("--"));
  const root = positionnels[0] ?? process.cwd();
  let problemes = verifier(root);
  if (cibles) {
    const voulus = new Set(cibles.map((c) => c.split(sep).join("/").replace(/^\.\//, "")));
    problemes = problemes.filter((p) => voulus.has(p.fichier));
  }
  if (args.includes("--json")) {
    console.log(JSON.stringify(problemes, null, 2));
  } else {
    for (const p of problemes) console.error(`${p.fichier}:${p.ligne} [${p.regle ?? "piege"}] ${p.message}`);
  }
  if (problemes.length) {
    if (!args.includes("--json")) console.error(`\n${problemes.length} piège(s) connu(s) détecté(s). Détail des règles : kits/controles/README.md de Best-README-Template ; historique : docs/erreurs-connues.md.`);
    process.exit(1);
  }
  if (!args.includes("--json")) console.log("Pièges connus : aucun détecté.");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2));
