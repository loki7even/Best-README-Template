# Erreurs connues

À lire avant tout débogage. Dès qu'une erreur est corrigée, ajouter une ligne dans le même commit. Si un contrôle automatique peut l'attraper, le proposer pour `kits/controles/verifier-pieges.ts` de Best-README-Template (source partagée, recopiée dans `scripts/`).

| Date | Symptôme | Cause | Correctif ou règle |
| --- | --- | --- | --- |
| | | | |

## Pièges de la stack (hérités du kit)

Ceux marqués « contrôlé » sont refusés par `npm run lint` et par le hook git avant chaque commit.

| Symptôme | Cause | Règle | Contrôle |
| --- | --- | --- | --- |
| « Hydration failed » dans la console, page qui clignote | Le rendu du build et celui du navigateur diffèrent (date, `window`, valeur aléatoire lue pendant le rendu) | Ce qui dépend du navigateur va dans un `useEffect` | `npm run verifier-site` (console) |
| `npm run build` plante sur `window is not defined` | Code navigateur exécuté au chargement d'un module pendant le pré-rendu | Lire `window` et créer le client Supabase dans une fonction appelée plus tard (déjà dans `src/lib/supabase.ts`) | Build |
| `vite preview` sert l'accueil partout et fausse le test du pré-rendu (Kizuna-Sekai) | Repli SPA de `vite preview` | `npm run preview` utilise `e2e/servir.ts`, qui répond 404 | Base du kit |
| N'importe qui lit les messages | Politique `select` trop large, ou table sans RLS | Lecture par `is_admin()` seulement (skill `supabase-migration`) | Relecture (`REVIEW.md`) |
| Clé secrète publiée dans le JavaScript du site | Nom secret derrière `VITE_` | Seules l'URL et la clé publishable ont le préfixe `VITE_` | Contrôlé |
| Pages au même titre ou à la même description | Registre `src/routes.ts` copié sans changer les textes | Un titre et une description par page | Tests et `npm run verifier-site` |
| Un utilitaire Tailwind reste sans effet (Tehei, Loudevia Games) | Règle CSS hors couche | Styles maison dans `@layer` | Contrôlé |
| Site indexé par erreur | `noindex` retiré | Privé par défaut jusqu'à demande de Lounes | Contrôlé |
| `.htaccess` oublié lors d'un envoi à la main | Fichier caché | L'afficher dans FileZilla | À la main |
