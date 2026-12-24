# Kits et contrôles sans IA : plan

**But :** chaque commit contrôlé sans IA, et chaque nouveau projet qui démarre avec les pièges connus déjà bloqués, à zéro token et zéro minute Actions.
**Approche :** un contrôle partagé sans dépendance (`kits/controles/verifier-pieges.ts`, TypeScript lancé par Node 22.18, tests `node --test`), recopié par `creer-projet.ts` dans chaque projet ; un `lefthook.yml` qui le lance avant chaque push ; une suite Playwright locale `verifier-site` ; deux nouveaux kits avec serveur (Next.js + Supabase, Vite + Supabase + admin).
**Contraintes :** rien hors de ce dépôt (adoption dépôt par dépôt, décidée par Lounes) ; aucun workflow ni déclencheur ajouté ; lint, build et tests lancés dans la session avant chaque mise à jour de la PR ; messages écrits pour un agent (cause, puis correctif).

## Fichiers
- Créer : `kits/controles/` (verifier-pieges, tests, lefthook, verifier-site, README)
- Créer : `kits/next-supabase/`, `kits/site-supabase-admin/`
- Modifier : `kits/creer-projet.ts`, `kits/README.md`, `kits/site-statique/` (utilise le contrôle partagé), `docs/lecons-projets.md`

## Tâches

### Lot 1. Contrôle partagé `kits/controles/verifier-pieges.ts`
- [x] Reprendre les 5 règles du kit site-statique (CSS hors couche, fond html/body, sélecteur instable, noindex, icône du kit).
- [x] Ajouter : secret commité, clé serveur en `VITE_` / `NEXT_PUBLIC_` ou lue côté client, workflow (push, schedule, `timeout-minutes`, Windows/macOS), variable absente de `.env.example`, nom de modèle Claude en dur ou retiré, page Next.js privée sans `noindex`.
- [x] Fichiers suivis par git seulement (`git ls-files`), exceptions par commentaire `pieges-ignorer: <regle> raison`, réglages dans `pieges.config.json`.
- [x] Tests `node --test kits/controles/tests/` ; le kit site-statique reçoit le fichier partagé.
- [x] Commit : `feat: contrôle partagé des pièges connus (kits/controles)`

### Lot 2. lefthook
- [x] `kits/controles/lefthook.yml` (pre-commit : pièges sur les fichiers indexés ; pre-push : lint, build, tests), installation Windows documentée.
- [x] Commit : `feat: hooks git lefthook dans les kits`

### Lot 3. Suite `verifier-site`
- [x] Playwright Test local : routes lues dans le sitemap ou `routes.json`, 200, un seul `h1`, titre et description uniques, canonique, `og:image`, liens internes, console, `noindex` des pages privées, contenu sans JavaScript, captures 412 et 1 366 px.
- [x] Essai sur un projet généré depuis site-statique.
- [x] Commit : `feat: suite verifier-site (Playwright local)`

### Lot 4. Kits avec serveur
- [x] `next-supabase` : Next.js 16, Supabase RLS, lien magique, `PaymentProvider` (Stripe derrière une interface), Resend, pages légales.
- [x] `site-supabase-admin` : Vite, Supabase, `/admin`, pré-rendu.
- [x] Commit par kit.

### Lot 5. Générateur et docs
- [x] `creer-projet.ts` génère les quatre kits et recopie les contrôles ; `kits/README.md`, `docs/lecons-projets.md`.

## Journal
- Fait : kit site-supabase-admin et lot 5 (projet généré : lint, 5 tests, build avec 4 pages pré-rendues, verifier-site 9/9 dont contenu sans JavaScript).
- Fait : kit next-supabase (projet généré : lint, 4 tests, next build, verifier-site 11/11 ; la suite a attrapé une description partagée entre pages, corrigée dans le kit).
- Fait : lot 3 (34 tests node, projet généré : 2 routes vérifiées par Playwright en 5 s ; noindex retiré et double h1 bien refusés).
- Décision : verifier-site lit le sitemap sur disque (dist/sitemap.xml), pas par HTTP — Playwright doit connaître les tests avant de lancer le serveur — risque : un sitemap généré à la volée (Next.js) demande `routes` dans verifier-site.json.
- Fait : lots 1 et 2 (28 tests `node --test`, projet généré : lint, 14 tests Vitest et build:fichier passent ; hook pre-commit essayé : une clé Stripe indexée bloque le commit).
- Décision : tests du contrôle partagé en `node:test`, pas Vitest — aucune installation dans ce dépôt modèle (il n'a pas de `package.json`) — risque : syntaxe d'assertion différente de Vitest dans les kits, acceptable.
- Décision : une seule branche et une PR mise à jour lot par lot (branche imposée par la session) — risque : PR plus grosse à relire ; chaque lot a son commit.
