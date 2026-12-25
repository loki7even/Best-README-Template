# Décisions

Format court : contexte, décision, conséquence.

## __DATE__ : départ depuis le kit site-supabase-admin

- Contexte : les sites vitrines avec un petit espace d'administration (messages, contenus) refaisaient à chaque fois Supabase, la connexion de l'équipe et le pré-rendu pour le référencement.
- Décision : partir du kit `site-supabase-admin` de Best-README-Template (Vite, pré-rendu au build, Supabase avec RLS, `/admin/` par lien magique, contrôles sans IA).
- Conséquence : la première heure du projet est déjà faite ; une amélioration de la base se fait dans le kit, pas seulement dans ce dépôt. Hébergement statique (Ionos, OVH) : aucun serveur à maintenir, les droits sont tenus par Supabase.
