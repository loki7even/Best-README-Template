# Architecture

- **Pages** (`app/`) : app router de Next.js 16. Les pages publiques sont rendues côté serveur ou pré-rendues ; `/espace` est réservée aux personnes connectées.
- **Session** (`proxy.ts` à la racine, logique dans `lib/supabase/proxy.ts`) : rafraîchit la session Supabase à chaque requête et renvoie vers `/connexion` sur les chemins protégés. Il doit rester à côté de `app/` (ailleurs, il ne tourne jamais, sans erreur).
- **Supabase** (`lib/supabase/`) : `client.ts` pour le navigateur, `server.ts` pour le serveur (session lue dans les cookies, toujours `getClaims()`), `createAdminClient()` avec la clé secrète pour les seuls webhooks. Les droits viennent des politiques RLS (`supabase/migrations/`).
- **Connexion** (`app/connexion/`, `app/auth/confirm/`) : lien magique. Action serveur validée par Zod, redirection limitée au site (`lib/redirection.ts`).
- **Paiement** (`lib/paiement/`) : interface `PaymentProvider` ; `stripe.ts` (Checkout) et `fictif.ts` (développement, aucun appel réseau), choisis par `PAYMENT_PROVIDER`. La commande est créée « en attente » au nom de la personne connectée ; seul le webhook signé la passe à « payée ».
- **E-mails** (`lib/mail.ts`) : Resend, serveur seulement ; sans clé, le message s'affiche dans la console.
- **Variables** (`lib/env.ts`, `lib/env.server.ts`) : lues et validées en un seul endroit ; `env.server.ts` refuse d'être importé côté client (`server-only`).
- **Privé par défaut** : `robots: { index: false }` dans `app/layout.tsx` et `X-Robots-Tag` dans `next.config.ts`.
- **Contrôles sans IA** : `scripts/verifier-pieges.ts` (lancé par `npm run lint` et avant chaque commit), `lefthook.yml` (lint, tests, build avant chaque push), `npm run verifier-site` (Playwright local sur les routes de `verifier-site.json`).
