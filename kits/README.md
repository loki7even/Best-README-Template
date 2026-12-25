# Kits de départ

Les kits ajoutent du code prêt à l'emploi par-dessus le modèle, pour que la première heure d'un nouveau projet soit déjà faite et que les pièges déjà payés sur les autres projets ne reviennent pas. Ils servent aux **nouveaux** projets : un dépôt existant n'est pas mis en conformité sans demande de Lounes.

| Kit | Pour quoi | Ce qu'il apporte |
| --- | --- | --- |
| [site-statique](site-statique/) | Site ou appli web sans serveur (comme Kizuna Games, Loudevia Games, Toile de savoirs) | React 19, Vite 8, TypeScript, Tailwind 4, Zod 4, Vitest ; routes par ancre, état gardé dans le navigateur, fichier unique, `.htaccess` noindex, docs du projet, contrôle des pièges connus dans `npm run lint` |
| [controles](controles/) | Tous les projets | Contrôle des pièges connus sans IA (secrets, clés exposées, workflows, variables, modèles Claude, `noindex`, CSS), hooks git lefthook ; recopiés par `creer-projet.ts` |
| [next-supabase](next-supabase/) | Site avec comptes et paiement (comme PharmaHub et les modèles clients) | Next.js 16, Supabase (RLS, lien magique, `getClaims`), paiement derrière `PaymentProvider` (Stripe Checkout, prestataire fictif), Resend, pages légales à compléter, privé par défaut, migration de départ, Vitest et verifier-site |
| [site-supabase-admin](site-supabase-admin/) | Site vitrine avec formulaire et administration, hébergé en statique (Ionos, OVH) | Vite 8, pré-rendu au build (une page HTML par route, titre et description propres), adresses réelles, Supabase avec RLS (`is_admin()`), `/admin/` par lien magique, `.htaccess` (HTTPS, 404, noindex) |
| [logiciel-tauri](logiciel-tauri/) | Logiciel de bureau Tauri 2 (comme Atelier, Formateur, KZ Monteur) | Module Claude par le SDK officiel et clé dans le trousseau, testés ; icône propre ; liste des pièges |

## Créer un projet depuis un kit

Node 22.18 ou plus. Depuis un clone de ce dépôt, à côté du dossier du nouveau projet (dépôt vide créé par Lounes, en session cloud avec le lien `https://github.com/new?owner=loki7even&name=<nom>&visibility=private`) :

```bash
node Best-README-Template/kits/creer-projet.ts <kit> <nom> --nom "Nom affiché" --port 5210
cd <nom>
npm install                       # installe aussi les hooks git (lefthook)
npm run lint && npm test && npm run build
npm run verifier-site             # une fois par PC avant : npx playwright install chromium
```

`<kit>` : `site-statique`, `next-supabase` ou `site-supabase-admin`. Chaque projet reçoit les contrôles de [controles/](controles/README.md) (`scripts/verifier-pieges.ts`, `lefthook.yml`, `e2e/` et `playwright.config.ts`).

| Besoin | Kit |
| --- | --- |
| Jeu, outil ou page sans compte ni base, hors ligne, fichier unique possible | `site-statique` |
| Vitrine référencée avec formulaire et petit espace d'équipe, hébergement Ionos ou OVH | `site-supabase-admin` |
| Comptes clients, paiement, e-mails, rendu serveur (Vercel) | `next-supabase` |

Le script recopie les fichiers communs du modèle (`.github` avec la CI et Dependabot, `.claude`, `AGENTS.md`, `REVIEW.md`, guides de `docs/`), puis le kit, remplace le nom, l'identifiant, le port, la couleur et la date, et dessine une icône propre au projet (initiales sur sa couleur). Il refuse un dossier qui contient déjà un `package.json`. Ensuite : remplir les `[crochets]` de `CLAUDE.md`, `docs/projet.md` et `docs/plan.md`, puis suivre le skill `projet-demarrage` à partir de l'étape du registre.

Ports déjà pris : 5173 (Loudevia), 5180 (Toile de savoirs), 5190 (Kizuna Games), 5200 (Loudevia Games). Prendre le suivant libre (5210, 5220…).

## Autres commandes

```bash
node kits/creer-projet.ts icone "Nom du logiciel" app-icon.svg   # puis, pour Tauri : npx tauri icon app-icon.svg
node kits/creer-projet.ts verifier-icones ../LOUDEVIA            # deux logiciels avec la même icône ?
```

## Faire évoluer un kit

- Un piège corrigé dans un projet, qui peut revenir ailleurs : une ligne dans [docs/lecons-projets.md](../docs/lecons-projets.md), une ligne dans `site-statique/docs/erreurs-connues.md` (« Pièges de la stack »), et si une règle simple peut l'attraper, un contrôle dans [controles/verifier-pieges.ts](controles/verifier-pieges.ts) avec son test (marche à suivre dans [controles/README.md](controles/README.md)).
- Tests du contrôle partagé : `node --test "kits/controles/tests/*.test.ts"` (aucune installation).
- Vérifier un changement d'un kit : `node kits/creer-projet.ts <kit> /tmp/essai --nom "Essai"`, puis `git init && npm install && npm run lint && npm test && npm run build && npm run verifier-site` dans `/tmp/essai` (en session cloud : `CHROMIUM_PATH=/opt/pw-browsers/chromium`). La CI `Kits` ne vérifie que site-statique, sur chaque PR qui touche `kits/`.
- Module Tauri : `cargo test` dans `logiciel-tauri/claude/`, puis recopier les fichiers dans les logiciels qui le veulent.
- Les versions du `package.json` du kit montent à la main, une fois par trimestre, en même temps que la migration des majeures (voir [docs/maintenance-dependances.md](../docs/maintenance-dependances.md)).
