# __NOM__ : consignes pour Claude

[Ce que fait le projet en une phrase, pour qui.] Tout est rédigé en français, ton direct, phrases complètes. Documentation complète dans [docs/README.md](docs/README.md).

## Objectif

[Ce que le projet doit permettre, critère de réussite.] Plan : [docs/plan.md](docs/plan.md).

## Stack

| Chemin | Rôle |
| --- | --- |
| `src/routes.ts` | Registre des pages : chemin, titre, description, pré-rendu ou non |
| `src/pages/` | Une page par route ; `Admin.tsx` rendue dans le navigateur seulement |
| `src/lib/router.tsx` | Adresses réelles, liens `<a href>` |
| `src/lib/supabase.ts` | Client Supabase (clé publishable), créé à la première utilisation |
| `src/entry-server.tsx`, `scripts/prerendu.ts` | Pré-rendu de chaque page au build |
| `supabase/migrations/` | Schéma versionné, RLS sur chaque table, `is_admin()` |
| `public/.htaccess` | HTTPS, réécritures, 404, noindex |
| `scripts/verifier-pieges.ts` | Contrôle des pièges connus, lancé par `npm run lint` |
| `e2e/`, `playwright.config.ts`, `verifier-site.json` | Suite verifier-site (Playwright, en local seulement) |
| `lefthook.yml` | Hooks git installés par `npm install` : pièges avant chaque commit, lint, tests et build avant chaque push |

React 19, Vite 8, TypeScript, Tailwind 4, Supabase, Zod 4, Vitest, Playwright. Node 22.18 ou plus. Détail : [docs/architecture.md](docs/architecture.md).

## Commandes

```bash
npm ci
npm run dev            # http://localhost:__PORT__
npm run lint           # TypeScript + contrôle des pièges connus
npm test               # Vitest
npm run build          # dist/ pré-rendu (lance aussi lint)
npm run preview        # sert dist/ avec de vrais 404
npm run verifier-site  # Playwright local : chaque route, sans JavaScript compris
deployer               # mise en ligne depuis le PC (outil du dépôt LOUDEVIA), voir docs/mise-en-ligne.md
```

## Règles propres au projet

- **Nouvelle page** : une ligne dans `src/routes.ts` (titre et description uniques), un `case` dans `src/App.tsx`, une route dans `verifier-site.json`. Privée par défaut.
- **Pré-rendu** : rien qui dépend du navigateur (`window`, date, aléatoire) pendant le rendu ; dans un `useEffect`. Une erreur d'hydratation dans la console fait échouer `npm run verifier-site`.
- **Supabase** : clé publishable seulement côté site ; tout droit passe par RLS. Changement de schéma : skill `supabase-migration`. Pas de clé secrète dans ce projet (pas de serveur) : un besoin serveur se fait par Edge Function.
- **Formulaires** : Zod dans la page et contrôles `CHECK` dans la base (la base est la validation côté serveur).
- **Styles** : tout style maison dans `@layer base`, `@layer components` ou `@utility` ; fond sur `html` seulement (contrôlé).
- Identifiants en anglais, commentaires et textes affichés en français.
- [Règle propre au projet, fichier à ne pas toucher, décision à respecter…]

## Erreurs et économie de contexte

- Avant de déboguer, lire [docs/erreurs-connues.md](docs/erreurs-connues.md) (skill `debogage-methodique` : cause avant correctif, arrêt après trois échecs). Dès qu'une erreur est corrigée, y ajouter une ligne dans le même commit ; si elle peut toucher d'autres projets, la signaler pour `docs/lecons-projets.md` de Best-README-Template, et si un contrôle peut l'attraper, l'ajouter à `kits/controles/verifier-pieges.ts` de Best-README-Template.
- Avant de dire « fini » ou d'ouvrir une PR : skill `verification-avant-livraison` (vérifications lancées en local, résultat cité). Relecture : `/code-review` suit [REVIEW.md](REVIEW.md).
- Skill propre au projet : `.claude/skills/<nom>/SKILL.md`. `/ship` et `/steward` suivent [.claude/skills/steward/SKILL.md](.claude/skills/steward/SKILL.md).
- Gros chantier : skill `plan-de-chantier`, plan versionné dans `docs/plans/`.
- Ce fichier reste court (moins de 150 lignes) : le détail va dans `docs/`, avec un lien ici.

## GitHub Actions et mise en ligne

Quota de minutes partagé entre tous les dépôts privés : CI seulement sur les PR, `timeout-minutes` partout, aucun déploiement automatique. Voir [docs/quota-github-actions.md](docs/quota-github-actions.md). Mise en ligne à la demande de Lounes : [docs/mise-en-ligne.md](docs/mise-en-ligne.md).
