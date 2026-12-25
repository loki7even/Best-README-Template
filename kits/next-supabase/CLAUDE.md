# __NOM__ : consignes pour Claude

[Ce que fait le projet en une phrase, pour qui.] Tout est rédigé en français, ton direct, phrases complètes. Documentation complète dans [docs/README.md](docs/README.md).

## Objectif

[Ce que le projet doit permettre, critère de réussite.] Plan : [docs/plan.md](docs/plan.md).

## Stack

| Chemin | Rôle |
| --- | --- |
| `app/` | Pages (app router), routes API (`app/api/`), connexion (`app/connexion/`, `app/auth/`), pages légales |
| `proxy.ts` | Rafraîchit la session à chaque requête ; doit rester à côté de `app/` |
| `lib/supabase/` | Clients Supabase : navigateur, serveur (`getClaims()`), admin (clé secrète, webhooks seulement) |
| `lib/paiement/` | Interface `PaymentProvider`, Stripe et prestataire fictif |
| `lib/mail.ts` | E-mails par Resend (serveur seulement) |
| `lib/env.ts`, `lib/env.server.ts` | Variables validées en un seul endroit |
| `lib/site.ts` | Identité du site (nom, éditeur, contact) |
| `supabase/migrations/` | Schéma versionné, RLS sur chaque table |
| `scripts/verifier-pieges.ts` | Contrôle des pièges connus (secrets, clés exposées, workflows…), lancé par `npm run lint` |
| `e2e/`, `playwright.config.ts`, `verifier-site.json` | Suite verifier-site (Playwright, en local seulement) |
| `lefthook.yml` | Hooks git installés par `npm install` : pièges avant chaque commit, lint, tests et build avant chaque push |

Next.js 16, React 19, TypeScript, Tailwind 4, Supabase (`@supabase/ssr`), Stripe, Resend, Zod 4, Vitest, Playwright. Node 22.18 ou plus. Détail : [docs/architecture.md](docs/architecture.md).

## Commandes

```bash
npm ci
npm run dev            # http://localhost:__PORT__
npm run lint           # TypeScript + contrôle des pièges connus
npm test               # Vitest
npm run build
npm run verifier-site  # Playwright local : chaque route, noindex, h1, titres et descriptions uniques, liens, console
```

## Règles propres au projet

- **Clés** : la clé secrète Supabase, Stripe et Resend ne se lisent que côté serveur (`lib/env.server.ts`). `NEXT_PUBLIC_` seulement pour l'URL du site, l'URL Supabase et la clé publishable. `npm run lint` refuse le reste.
- **Session** : toujours `supabase.auth.getClaims()` côté serveur, jamais `getSession()` pour décider d'un accès. Rien entre `createServerClient` et `getClaims()` dans `lib/supabase/proxy.ts`.
- **Données** : RLS sur chaque table ; `createAdminClient()` seulement dans un webhook ou une tâche serveur qui n'agit pas au nom d'une personne. Changement de schéma : skill `supabase-migration`.
- **Paiement** : le statut « payé » ne vient que du webhook signé ; les prix sont lus en base côté serveur, jamais dans la requête du navigateur.
- **Formulaires** : validation Zod côté serveur, erreur affichée à la personne.
- **Pages** : privées par défaut (`robots` dans `app/layout.tsx`, `X-Robots-Tag` dans `next.config.ts`) ; une `description` propre à chaque page ; nouvelle route ajoutée à `verifier-site.json`.
- **Styles** : tout style maison dans `@layer base`, `@layer components` ou `@utility` (contrôlé).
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
