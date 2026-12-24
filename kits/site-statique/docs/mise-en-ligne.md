# Mise en ligne

Site statique : le dossier `dist/` suffit. La mise en ligne passe par l'outil `deployer` du dépôt LOUDEVIA (voir `LOUDEVIA/docs/deploiement-manuel.md`), sans GitHub Actions. Une fusion sur `main` ne publie rien, et rien ne part en ligne sans demande de Lounes.

## Première fois (Lounes)

1. Ionos > Domaines et SSL : créer le sous-domaine, relié à un dossier dédié (jamais la racine du webspace).
2. Activer le certificat SSL du sous-domaine.
3. Ionos > Hébergement > SFTP & SSH : créer un utilisateur limité à ce dossier.
4. PowerShell dans le dossier du dépôt : `deployer -Essai`, vérifier la liste, puis `deployer`. `deploiement.json` est créé au premier lancement : le commiter (il ne contient aucun secret).

## Les fois suivantes

`deployer` depuis le dossier du dépôt, après la fusion voulue sur `main`.

## À savoir

- L'adresse est publique mais non indexée (`noindex` dans la page, `X-Robots-Tag` dans `public/.htaccess`, `robots.txt`). Avant de rendre le site public : skill `site-mise-en-ligne`.
- `public/.htaccess` est un fichier caché : il part avec `dist/`, l'afficher dans FileZilla lors d'un envoi à la main.
- Sans hébergement, `npm run build:fichier` donne `dist/__ID__.html`, à ouvrir d'un double-clic.
