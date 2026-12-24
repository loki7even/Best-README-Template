# Décisions

Format court : contexte, décision, conséquence.

## __DATE__ : départ depuis le kit next-supabase

- Contexte : les sites avec compte et paiement (PharmaHub, modèles clients) refaisaient à chaque fois la connexion Supabase, les politiques RLS, le paiement et les pages légales.
- Décision : partir du kit `next-supabase` de Best-README-Template (Next.js 16, Supabase avec RLS, lien magique, paiement derrière `PaymentProvider`, Resend, pages légales, contrôles sans IA).
- Conséquence : la première heure du projet est déjà faite ; une amélioration de la base se fait dans le kit, pas seulement dans ce dépôt. Le paiement passe par une interface : changer de prestataire ne touche pas aux pages.
