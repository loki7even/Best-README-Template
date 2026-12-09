# [Nom du projet] : consignes pour Claude

[Ce que fait le projet en une phrase, pour qui.] Tout est rédigé en français, ton direct, phrases complètes. Documentation complète dans [docs/README.md](docs/README.md).

## Structure

| Chemin | Rôle |
| --- | --- |
| `src/pages/` | [Une page par route] |
| `src/components/` | [Composants réutilisables, CSS à côté du composant si pas de Tailwind] |
| `src/lib/` | [Utilitaires et clients de services (Supabase, Stripe…)] |
| `src/i18n/` | [Textes affichés si le site est bilingue : jamais de texte en dur] |
| `docs/` | Documentation du projet, numérotée (`01-architecture.md`…) |

Stack : [React 19, TypeScript, Vite, Tailwind CSS 4 / Next.js / Expo…]. Hébergement : [Ionos / OVH / Vercel / EAS].

## Commandes

```bash
npm ci
npm run dev
npm run lint     # à lancer avant chaque commit
npm run build    # à faire passer avant chaque PR (la CI lance lint + build)
```

## Conventions

- Composants en `PascalCase`, hooks en `useCamelCase`, fichiers utilitaires en `camelCase`.
- Identifiants et noms de fichiers en anglais, commentaires et documentation en français.
- Commits au format Conventional Commits (`feat:`, `fix:`, `docs:`…), voir `CONTRIBUTING.md`.
- Une branche et une pull request par changement ; ne jamais pousser directement sur `main`.
- Dépendances : les PR Dependabot suivent [docs/maintenance-dependances.md](docs/maintenance-dependances.md) (mineures fusionnées à CI verte, une par une ; majeures soumises à Lounes). Un merge sur `main` ne publie rien : mise en ligne à la demande [Run workflow ou envoi depuis le PC, hébergeur …].
- Toute nouvelle page est privée par défaut (noindex, hors menu et sitemap) jusqu'à ce que Lounes demande de la rendre publique.

## Sécurité

- Aucun secret dans le code ni dans un fichier commité : uniquement dans `.env.local` (ignoré) et dans les secrets GitHub ou de l'hébergeur.
- Toute nouvelle variable d'environnement est ajoutée, sans valeur, à `.env.example`.
- Les clés serveur (Supabase service role, Stripe secret…) ne s'utilisent que côté serveur, jamais dans un composant client ni une variable `VITE_` / `NEXT_PUBLIC_`.
- Changement de schéma Supabase : skill `supabase-migration`. Avant une mise en ligne : skill `site-mise-en-ligne`.

## Erreurs et économie de contexte

- Avant de déboguer, lire [docs/erreurs-connues.md](docs/erreurs-connues.md) (skill `debogage-methodique` : cause avant correctif, stop après trois échecs). Dès qu'une erreur est corrigée, y ajouter une ligne (symptôme, cause, correctif) dans le même commit ; si elle peut toucher d'autres projets, la signaler pour [docs/lecons-projets.md](docs/lecons-projets.md).
- Avant de dire « fini » ou d'ouvrir une PR : skill `verification-avant-livraison` (lint et build lancés en local, résultat cité).
- Relecture : `/code-review` suit [REVIEW.md](REVIEW.md) (règles bloquantes du projet). Surveillance d'une PR avec `/ship` ou `/steward` : consignes dans [.claude/skills/steward/SKILL.md](.claude/skills/steward/SKILL.md).
- Skill propre au projet : dans `.claude/skills/<nom>/SKILL.md` (versionnée, donc chargée aussi en session cloud).
- Gros chantier (plusieurs fichiers ou sessions) : skill `plan-de-chantier`, plan versionné dans [docs/plans/](docs/plans/).
- Ce fichier reste court (moins de 150 lignes) : le détail va dans `docs/`, avec un lien ici.
- Une tâche par session (ou `/clear` entre deux tâches). Pour une recherche dans tout le dépôt, passer par le sous-agent Explore plutôt que lire les fichiers un par un.

## GitHub Actions et serveurs

- Le quota de minutes Actions est partagé entre tous les dépôts privés du compte : CI seulement sur les PR, **tout déploiement à la demande** (jamais à la fusion ni planifié), `timeout-minutes` sur chaque job, pas de machine Windows ou macOS ni de tâche planifiée sans accord de Lounes. Voir [docs/quota-github-actions.md](docs/quota-github-actions.md).
- Si Actions est bloqué, vérifier sur le PC (`npm ci && npm run lint && npm run build`) puis déployer à la main ; chez OVH, avec FileZilla ([docs/ftp-sftp-filezilla.md](docs/ftp-sftp-filezilla.md)).
- Leçons des autres projets : [docs/lecons-projets.md](docs/lecons-projets.md).

## Règles propres au projet

- [Piège connu, fichier à ne pas toucher, décision à respecter…]
