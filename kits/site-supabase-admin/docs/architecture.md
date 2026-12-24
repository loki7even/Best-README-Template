# Architecture

- **Pages** (`src/pages/`, registre `src/routes.ts`) : chaque page a son chemin, son titre et sa description dans le registre ; les tests vérifient qu'ils sont uniques. Nouvelle page : une ligne dans `src/routes.ts`, un `case` dans `src/App.tsx`, une route dans `verifier-site.json`.
- **Pré-rendu** (`src/entry-server.tsx`, `scripts/prerendu.ts`) : `npm run build` construit le site, puis un rendu serveur écrit `dist/<page>/index.html` avec le contenu, le titre et la description. Moteurs, aperçus de liens et visiteurs sans JavaScript voient la page ; React la reprend ensuite (`hydrateRoot`).
- **Routeur** (`src/lib/router.tsx`) : adresses réelles (`/contact/`), liens `<a href>` qui marchent sans JavaScript, navigation sans rechargement sinon.
- **Supabase** (`src/lib/supabase.ts`) : clé publishable seulement, client créé à la première utilisation (jamais pendant le pré-rendu). Les droits sont dans `supabase/migrations/` : n'importe qui peut écrire un message de contact (contrôles `CHECK`), seuls les comptes de la table `admins` le lisent (`is_admin()`).
- **Administration** (`/admin/`) : coquille vide au build, rendue dans le navigateur ; connexion par lien magique réservée aux comptes existants (`shouldCreateUser: false`).
- **Hébergement** (`public/.htaccess`) : HTTPS, `/contact` vers `/contact/`, tout `/admin/...` vers la coquille, 404 propre, `X-Robots-Tag` noindex.
- **Contrôles sans IA** : `scripts/verifier-pieges.ts` (lancé par `npm run lint` et avant chaque commit), `lefthook.yml` (lint, tests, build avant chaque push), `npm run verifier-site` (sert `dist/` sans repli SPA et vérifie chaque route, y compris sans JavaScript).
