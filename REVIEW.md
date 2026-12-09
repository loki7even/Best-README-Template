# Règles de relecture

Lu par `/code-review` (et par `/ship`, qui s'en sert) à chaque relecture locale, en plus de `CLAUDE.md`. Un `REVIEW.md` placé dans un sous-dossier s'ajoute à celui-ci pour les fichiers de ce dossier.

Signaler en priorité, dans cet ordre :

## Bloquant

- Un secret, un mot de passe, un jeton ou un identifiant d'hébergeur (FTP, SFTP, OVH, Ionos) dans un fichier commité, y compris dans la documentation.
- Une clé serveur (Supabase service role, Stripe secret, clé API Claude, Resend…) lue dans un composant client ou exposée par une variable `VITE_` ou `NEXT_PUBLIC_`.
- Une table Supabase sans politique RLS, ou une politique qui laisse lire les données d'un autre utilisateur.
- Un workflow GitHub Actions qui publie à la fusion (`push` sur `main`) ou sur un `schedule`, un job sans `timeout-minutes`, une machine Windows ou macOS hors `workflow_dispatch`.
- Une nouvelle page publique (indexée, dans le menu ou le sitemap) alors que Lounes n'a pas demandé de la publier : toute nouvelle page est privée par défaut.

## Important

- Une variable d'environnement nouvelle absente de `.env.example`.
- Du texte affiché écrit en dur dans un composant alors que le site est bilingue (`src/i18n/`).
- Une erreur corrigée sans sa ligne dans `docs/erreurs-connues.md`.
- Un nom de modèle Claude écrit en dur ailleurs que dans une seule constante, ou un modèle retiré (vérifier avec `/claude-api harness-audit`).
- Un formulaire sans validation côté serveur, ou un appel réseau sans gestion d'erreur visible pour l'utilisateur.

## À ne pas signaler

- Les choix de style déjà réglés par le linter (oxlint, ESLint, Prettier).
- Les commentaires et la documentation en français, les identifiants en anglais : c'est la convention.
- Les fichiers générés (`dist/`, `.next/`, lockfiles), sauf secret dedans.
