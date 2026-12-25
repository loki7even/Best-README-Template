# Erreurs connues

À lire avant tout débogage. Dès qu'une erreur est corrigée, ajouter une ligne dans le même commit. Si un contrôle automatique peut l'attraper, le proposer pour `kits/controles/verifier-pieges.ts` de Best-README-Template (source partagée, recopiée dans `scripts/`).

| Date | Symptôme | Cause | Correctif ou règle |
| --- | --- | --- | --- |
| | | | |

## Pièges de la stack (hérités du kit)

Ceux marqués « contrôlé » sont refusés par `npm run lint` et par le hook git avant chaque commit.

| Symptôme | Cause | Règle | Contrôle |
| --- | --- | --- | --- |
| Les personnes sont déconnectées au hasard | `proxy.ts` mal placé (il ne tourne pas), ou du code glissé entre `createServerClient` et `getClaims()` | `proxy.ts` à côté de `app/` ; rien avant `getClaims()` | À la main |
| Une page affiche les données d'un autre compte | Lecture faite avec la clé secrète, ou table sans RLS | Clé secrète réservée aux webhooks ; RLS sur chaque table (skill `supabase-migration`) | Relecture (`REVIEW.md`) |
| `next build` échoue sur « Variables manquantes » pour une page connectée | La page lit l'environnement avant `cookies()` et Next.js essaie de la pré-rendre | `createClient()` appelle `cookies()` en premier (déjà dans le kit) | Base du kit |
| Clé secrète publiée dans le JavaScript du site | Nom secret derrière `NEXT_PUBLIC_`, ou clé lue dans un fichier `"use client"` | Secrets côté serveur seulement | Contrôlé |
| Commande marquée payée sans paiement | Statut changé depuis la page de retour au lieu du webhook | Seul le webhook signé passe une commande à « payée » | Base du kit |
| Prix modifié par le navigateur | Montant lu dans la requête du client | Prix lus en base côté serveur (à brancher sur la table des produits) | Relecture |
| Lien magique qui renvoie vers un autre site | Paramètre `next` non vérifié | `cheminSur()` (testé) | Base du kit |
| Site indexé par erreur | `robots` retiré du layout | Privé par défaut jusqu'à demande de Lounes | Contrôlé |
| Pages au même titre ou à la même description | Métadonnées oubliées sur une nouvelle page | Une `description` par page | `npm run verifier-site` |
| GitHub Actions ne démarre plus sur aucun dépôt privé (LOUDEVIA) | Quota de minutes partagé épuisé | CI sur PR seulement, `timeout-minutes`, déploiement à la demande | Contrôlé |
