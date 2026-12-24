# Mise en ligne

Site statique : le dossier `dist/` suffit, envoyé par l'outil `deployer` du dépôt LOUDEVIA (Ionos) ou par FileZilla (OVH), sans GitHub Actions. Une fusion sur `main` ne publie rien, et rien ne part en ligne sans demande de Lounes. Avant de rendre le site public : skill `site-mise-en-ligne`.

## Première fois (Lounes, dans cet ordre)

1. **Supabase** : créer le projet (offre gratuite : deux projets actifs par compte), appliquer `supabase/migrations/` après relecture. Auth > URL Configuration : Site URL et Redirect URLs (`https://<site>/admin/`). Créer le compte de l'équipe (Auth > Users > Invite), puis ajouter son identifiant dans la table `admins`.
2. **`.env.local`** : `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` (elles sont recopiées dans le JavaScript au build : les changer demande un nouveau build).
3. **Hébergeur** : sous-domaine relié à un dossier dédié (jamais la racine du webspace), certificat SSL.
4. `npm run build`, puis `deployer -Essai` et `deployer` (Ionos) ou envoi FileZilla (OVH, `.htaccess` compris).
5. Vérifier : `VERIFIER_SITE_URL=https://<site> npm run verifier-site`.
