# __NOM__ : consignes pour Claude

[Ce que fait le projet en une phrase, pour qui.] Tout est rédigé en français, ton direct, phrases complètes. Documentation complète dans [docs/README.md](docs/README.md).

## Objectif

[Ce que le projet doit permettre, critère de réussite.] Plan : [docs/plan.md](docs/plan.md).

## Stack

| Chemin | Rôle |
| --- | --- |
| `src/pages/` | Une page par route (routes par ancre, `#/a-propos`) |
| `src/components/ui.tsx` | Briques d'interface communes (Card, Button, Overlay) |
| `src/lib/router.ts` | Routes par ancre : marche dans n'importe quel dossier et en fichier unique |
| `src/lib/store.ts` | État partagé gardé dans le navigateur (`useStore`, `actions`) |
| `src/index.css` | Thème Tailwind 4 (`@theme`) et styles maison, toujours dans une couche |
| `scripts/verifier-pieges.ts` | Contrôle des pièges connus (secrets, clés exposées, workflows, CSS…), lancé par `npm run lint` |
| `e2e/`, `playwright.config.ts`, `verifier-site.json` | Suite verifier-site (Playwright, en local seulement) |
| `lefthook.yml` | Hooks git installés par `npm install` : pièges avant chaque commit, lint, tests et build avant chaque push |
| `scripts/fichier-unique.ts` | `dist/__ID__.html`, tout en un fichier |

React 19, Vite 8, TypeScript, Tailwind 4, Zod 4, Vitest. Site statique, aucun serveur ni clé secrète, marche hors ligne. Node 22.18 ou plus (scripts en TypeScript lancés par Node). Détail : [docs/architecture.md](docs/architecture.md).

## Commandes

```bash
npm ci
npm run dev            # http://localhost:__PORT__
npm run lint           # TypeScript + contrôle des pièges connus
npm test               # Vitest
npm run build          # dist/ (statique, base relative), lance aussi lint
npm run build:fichier  # dist/__ID__.html : s'ouvre d'un double-clic
npm run verifier-site  # Playwright local : chaque route (verifier-site.json), noindex, h1, liens, console, captures
deployer               # mise en ligne depuis le PC (outil du dépôt LOUDEVIA), voir docs/mise-en-ligne.md
```

## Règles propres au projet

- **Styles** : tout style maison va dans `@layer base`, `@layer components` ou `@utility`. Une règle hors couche écrase les utilitaires Tailwind 4 ; `npm run lint` la refuse.
- **Fond de page** sur `html` seulement, jamais aussi sur `body` (les calques en `z-index` négatif disparaissent).
- **Sélecteurs `useStore`** : renvoyer une valeur stockée, jamais un tableau ou un objet créé à la volée (boucle infinie, erreur React 185).
- **Calque plein écran** (fenêtre, confettis) : `Overlay` ou `createPortal(…, document.body)`.
- Pas d'`import()` dynamique : `build:fichier` doit pouvoir tout intégrer.
- Site `noindex` (balise, `public/.htaccess`, `robots.txt`) ; rien en ligne sans demande de Lounes.
- Identifiants en anglais, commentaires et textes affichés en français.
- [Règle propre au projet, fichier à ne pas toucher, décision à respecter…]

## Erreurs et économie de contexte

- Avant de déboguer, lire [docs/erreurs-connues.md](docs/erreurs-connues.md) (skill `debogage-methodique` : cause avant correctif, arrêt après trois échecs). Dès qu'une erreur est corrigée, y ajouter une ligne (symptôme, cause, correctif) dans le même commit ; si elle peut toucher d'autres projets, la signaler pour `docs/lecons-projets.md` de Best-README-Template, et si un contrôle peut l'attraper, l'ajouter à `kits/controles/verifier-pieges.ts` de Best-README-Template.
- Avant de dire « fini » ou d'ouvrir une PR : skill `verification-avant-livraison` (vérifications lancées en local, résultat cité). Relecture : `/code-review` suit [REVIEW.md](REVIEW.md).
- Skill propre au projet : `.claude/skills/<nom>/SKILL.md` (versionnée, donc chargée aussi en session cloud). `/ship` et `/steward` suivent [.claude/skills/steward/SKILL.md](.claude/skills/steward/SKILL.md).
- Gros chantier (plusieurs fichiers ou sessions) : skill `plan-de-chantier`, plan versionné dans `docs/plans/`.
- Ce fichier reste court (moins de 150 lignes) : le détail va dans `docs/`, avec un lien ici.
- Une tâche par session (ou `/clear` entre deux tâches). Pour une recherche dans tout le dépôt, passer par le sous-agent Explore plutôt que lire les fichiers un par un.

## GitHub Actions

Quota de minutes partagé entre tous les dépôts privés : CI seulement sur les PR, `timeout-minutes` partout, aucun déploiement automatique. Voir [docs/quota-github-actions.md](docs/quota-github-actions.md).
