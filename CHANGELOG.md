# Changelog

Toutes les évolutions notables du projet sont notées ici.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions : [Semantic Versioning](https://semver.org/lang/fr/).

## [Non publié]

### Modifié (25 décembre 2026, contrôles sur un dépôt à plusieurs projets)
- `verifier-pieges` essayé sur LOUDEVIA : `push` limité aux branches de travail (`branches-ignore: [main]`) et job Windows/macOS gardé par `if: github.event_name == 'workflow_dispatch'` acceptés ; variables du système (`APPDATA`, `COMPUTERNAME`…) acceptées ; `.env` suivi volontairement accepté avec `pieges-ignorer: secret-commite` en tête ; modèles Claude : une constante par projet (dossier à manifeste, Edge Functions ensemble) et par langage.

### Ajouté (24 décembre 2026, contrôles sans IA)
- `kits/controles/verifier-pieges.ts` : contrôle partagé par tous les kits, sans dépendance ; aux cinq règles du kit site-statique s'ajoutent secret commité, clé serveur exposée (`VITE_`, `NEXT_PUBLIC_`, code client), workflow qui consomme le quota (push, schedule, `timeout-minutes`, Windows/macOS), variable absente de `.env.example`, modèle Claude en dur ou retiré, page Next.js sans `noindex`. Messages « cause, puis correctif » écrits pour un agent, exceptions `pieges-ignorer`, réglages `pieges.config.json`, 28 tests `node --test`.
- `kits/controles/lefthook.yml` : pièges avant chaque commit, lint, tests et build avant chaque push ; installation sous Windows documentée.
- `kits/controles/verifier-site/` : suite Playwright locale (200, un seul `h1`, titre et description uniques, `noindex` des pages privées, canonique et `og:image` des pages publiques, liens internes, console, contenu sans JavaScript, captures 412 et 1 366 px, références visuelles sur le PC seulement) et serveur statique sans repli SPA.
- Kit `next-supabase` : Next.js 16, Supabase avec RLS et lien magique, `PaymentProvider` (Stripe Checkout et prestataire fictif, statut « payé » par le webhook signé seulement), Resend, pages légales, migration de départ, variables validées par Zod.
- Kit `site-supabase-admin` : Vite, pré-rendu au build (une page HTML par route, hydratation), adresses réelles, Supabase avec RLS (`is_admin()`, formulaire de contact), `/admin/` par lien magique, `.htaccess` (HTTPS, 404, noindex).
- `creer-projet.ts` génère les trois kits complets (`site-statique`, `next-supabase`, `site-supabase-admin`).
- `verifier-pieges` : chaque fichier suit le `.env.example` le plus proche (dépôts à plusieurs projets).
- Le kit site-statique reçoit le contrôle partagé, lefthook et verifier-site par `creer-projet.ts` ; `.gitignore` ignore `test-results/` et `playwright-report/`.

### Ajouté (24 décembre 2026, kits de départ)
- `kits/` : kit `site-statique` (React 19, Vite 8, Tailwind 4, routes par ancre, état local, fichier unique, docs du projet) et kit `logiciel-tauri` (module Claude par le SDK officiel, clé dans le trousseau, testés) ; `kits/creer-projet.ts` crée un projet et une icône propre.
- Contrôle des pièges connus dans le `npm run lint` du kit : CSS hors couche Tailwind 4, fond sur `html` et `body`, sélecteur `useStore` instable, `noindex` absent, icône du kit laissée.
- Workflow `Kits` : sur les PR qui touchent `kits/`, un projet généré doit passer lint, tests et build.
- `docs/lecons-projets.md` : section « Sites React, Vite et Tailwind 4 ».

### Modifié (24 décembre 2026)
- Dependabot : aucune version majeure proposée (`dependency-name: "*"`), actions GitHub regroupées en une PR mensuelle ; `docs/maintenance-dependances.md` à jour.
- CI : `actions/checkout` et `actions/setup-node` en v7.

### Ajouté (22 décembre 2026, veille outils)
- `docs/outils-audit.md` : plugins à activer selon la stack (site, Next.js, Expo) et audits ponctuels (session-report, modern-web-guidance, skills Vercel, Trail of Bits, claude-security), avec les outils écartés.
- `.claude/settings.json` : règles `deny` contre les push sur `main` / `master` et les push forcés, respectées aussi par le mode auto depuis Claude Code 2.1.353.

### Ajouté (10 décembre 2026, nouveautés Claude Code)
- `REVIEW.md` : règles de relecture lues par `/code-review` et `/ship` (secrets, clés serveur côté client, RLS, workflows qui publient, pages publiques non demandées).
- `.claude/skills/` : dossier des skills propres au projet, chargées aussi en session cloud ; skill `steward` pour `/ship` et `/steward` (économie de minutes Actions, jamais de déploiement).
- `docs/lecons-projets.md` : section « Outils Claude » (modèles retirés de l'API, auto-compactage, Code Mode).

### Ajouté (19 novembre 2026, économie de tokens)
- `docs/erreurs-connues.md` : registre des erreurs du projet (symptôme, cause, correctif), lu avant tout débogage et complété dès qu'une erreur est corrigée.
- Section « Erreurs et économie de contexte » dans `CLAUDE.md` : registre, `CLAUDE.md` sous 150 lignes, une tâche par session, sous-agent Explore pour les recherches larges.
- Case « erreur ajoutée au registre » dans le modèle de PR.

### Modifié (19 novembre 2026)
- Règle de base : tout déploiement à la demande, jamais à la fusion ni planifié ; les exemples de workflows n'ont plus de bloc `push` commenté.

### Ajouté
- `docs/lecons-projets.md` : leçons de tous les projets (déploiement, offres gratuites, secrets, mobile, paiement).
- `docs/quota-github-actions.md` : quota de minutes partagé, règles pour l'économiser, déploiement à la main.
- `docs/ftp-sftp-filezilla.md` : FileZilla pour OVH et Ionos (configuration, envoi manuel, fichier d'état de l'action FTP, pièges).
- Section « Déploiement à la main » dans `docs/02-deploiement.md` et section « GitHub Actions et serveurs » dans `CLAUDE.md`.

### Modifié
- Branche principale renommée `master` → `main`, comme tous les dépôts Loudevia.
- `CLAUDE.md` contient désormais toutes les consignes (format des dépôts récents) ; `AGENTS.md` renvoie vers lui.
- `.claude/settings.json` active les plugins officiels (code-review, security-guidance, frontend-design, context7, commit-commands, claude-md-management).
- CI déclenchée sur `main` seulement.
- CI et exemples de déploiement : `timeout-minutes: 10` ; déploiements ignorés quand seule la doc change ; exemple OVH en FTPS avec interrupteur `OVH_DEPLOY`.
- CI : le workflow échouait au démarrage depuis la version 2.0.0 (`hashFiles()` dans le `env` du job, non permis) ; le test du `package-lock.json` passe dans chaque étape.
- Mise en ligne à la demande par défaut (exemples de déploiement en `workflow_dispatch`, bloc `push` commenté), CI seulement sur les PR, Dependabot npm mensuel : reprise des décisions du 19 novembre 2026 sur LOUDEVIA.
- Tableau des effets d'un merge : Kizuna-Sekai passe chez OVH, ajout de post-a-thought.

## [2.0.0] - 2026-10-29

### Ajouté
- Configuration GitHub : CI (lint et build), modèles d'issues et de pull request, Dependabot, CODEOWNERS.
- `AGENTS.md`, `CLAUDE.md` et `.claude/settings.json` pour les agents IA.
- `CONTRIBUTING.md` (branches, Conventional Commits, squash merge) et `SECURITY.md`.
- `.editorconfig`, `.gitignore` (Node, Vite, Next.js, Expo), `.env.example`, `.nvmrc` (Node 22).
- Exemples de workflows de déploiement : Ionos (SFTP), OVH (FTP), GitHub Pages.
- Guide d'utilisation du modèle (`TEMPLATE.md`) et index de documentation (`docs/`).

### Modifié
- README réécrit en français, au format des projets Loudevia (stack, commandes, variables, déploiement, statut).
- `LICENSE.txt` renommé en `LICENSE`.

### Supprimé
- `BLANK_README.md` (fusionné dans le README) et la capture d'écran d'exemple.

## [1.0.0]

Version d'origine du [Best-README-Template](https://github.com/othneildrew/Best-README-Template).
