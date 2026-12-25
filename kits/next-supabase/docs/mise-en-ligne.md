# Mise en ligne

Rien ne part en ligne sans demande de Lounes, et une fusion sur `main` ne publie rien. Avant de rendre le site public : skill `site-mise-en-ligne`.

## Première fois (Lounes, dans cet ordre)

1. **Supabase** : créer le projet (offre gratuite : deux projets actifs par compte). Appliquer `supabase/migrations/` (`supabase db push`, après relecture). Auth > URL Configuration : Site URL et Redirect URLs (`https://<site>/auth/confirm`). Auth > Email Templates > Magic Link : lien `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}`.
2. **Resend** : vérifier le domaine d'envoi (enregistrements DNS ajoutés sans toucher aux MX existants), créer une clé ; la brancher aussi comme SMTP de Supabase Auth pour que les liens magiques partent du domaine.
3. **Stripe** : clés en mode test d'abord ; webhook vers `https://<site>/api/paiement/webhook` (événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`). `PAYMENT_PROVIDER=stripe`.
4. **Hébergeur** (Vercel ou autre) : importer le dépôt sans déploiement automatique sur `main` si possible, renseigner les variables de `.env.example`, déployer à la demande.
5. Vérifier : `VERIFIER_SITE_URL=https://<site> npm run verifier-site`.

## À savoir

- Les variables `NEXT_PUBLIC_` sont recopiées dans le JavaScript au moment du build : les changer demande un nouveau build.
- La clé secrète Supabase (`SUPABASE_SECRET_KEY`) et les clés Stripe et Resend ne vont que dans les variables de l'hébergeur, jamais dans le dépôt.
