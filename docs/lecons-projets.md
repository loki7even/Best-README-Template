# Leçons des projets

Mis à jour le 24 décembre 2026

Ce que les projets de Lounes ont appris à leurs dépens, rassemblé ici pour ne pas le réapprendre. Chaque ligne cite le dépôt où le détail se trouve. Les erreurs propres à un seul projet vont dans son `docs/erreurs-connues.md` ; celles qui peuvent toucher d'autres projets remontent ici. Ajouter une ligne à chaque piège nouveau, et la règle correspondante dans le modèle (`CLAUDE.md`, workflows ou checklist de `TEMPLATE.md`).

## Les deux leçons principales

| Leçon | Règle retenue | Guide |
| --- | --- | --- |
| Le quota de minutes GitHub Actions est partagé entre tous les dépôts privés du compte. En novembre 2026, les installeurs Windows et macOS de LOUDEVIA l'ont épuisé et ont bloqué CI et déploiements partout | Machines Windows et macOS à la demande seulement, `timeout-minutes` sur chaque job, pas de tâche planifiée inutile ; quand le quota est atteint, vérifier et déployer à la main | [quota-github-actions.md](quota-github-actions.md) |
| Faire tourner CI et déploiement à chaque fusion sur `main` consomme des minutes pour rien : la PR a déjà été vérifiée | Règle de base depuis le 19 novembre 2026, pour tous les projets : tout déploiement à la demande (Run workflow ou depuis le PC), CI seulement sur les PR, Dependabot mensuel, installeurs construits sur le PC (`construire.ps1`) | [quota-github-actions.md](quota-github-actions.md) |
| Chez OVH, FileZilla est le moyen le plus sûr de voir et de manipuler le serveur (envoi à la main, `.htaccess`, sauvegarde, ménage) | FTP explicite sur TLS, fichiers cachés affichés, mots de passe protégés par un mot de passe principal ; après un envoi à la main, supprimer le fichier d'état de l'action FTP | [ftp-sftp-filezilla.md](ftp-sftp-filezilla.md) |

## Déploiement et hébergement

| Leçon | Règle retenue | Source |
| --- | --- | --- |
| Un merge qui met le site en production surprend et consomme des minutes | Un merge ne publie rien ; chaque `CLAUDE.md` le rappelle ; tableau commun dans [maintenance-dependances.md](maintenance-dependances.md) | Tous les dépôts |
| Un miroir avec suppression (`lftp --delete`) vers la racine du webspace efface les autres sites | Dossier cible dédié par site (`/loudevia`, `/lagames`, `/poemes`) ; le workflow refuse `/` | LOUDEVIA, LAGames |
| Couper les mises en ligne automatiques doit être simple (maintenance, passation, hébergement pas encore prêt) | Job conditionné par une variable de dépôt (`if: vars.OVH_DEPLOY == 'oui'`) plutôt que de supprimer le workflow | Kizuna-Sekai |
| `vite preview` sert l'accueil sur toutes les adresses et fausse le test d'un site pré-rendu | Tester `dist/` avec `python3 -m http.server` | Kizuna-Sekai |
| Le `.htaccess` (redirections HTTPS, réécriture SPA, en-têtes) est un fichier caché, facile à oublier lors d'un envoi à la main | Le garder dans `public/` pour qu'il parte avec le build ; l'afficher dans FileZilla | Kizuna-Sekai, LAGames |
| Un domaine sans registre du commerce (`.dz`) ou pas encore acheté retarde la mise en ligne | Publier d'abord sur un sous-domaine déjà payé (`client.loudevia.fr`), l'URL du site dans une seule constante | LAGames |
| HSTS activé trop tôt bloque le site si le certificat a un souci | Activer l'en-tête HSTS seulement après quelques jours de HTTPS sans erreur | LAGames, Kizuna-Sekai |
| Les enregistrements MX, SPF et DKIM font marcher les e-mails du domaine | Ne jamais les modifier ni « réinitialiser la zone DNS » en reliant un site | Kizuna-Sekai |
| Un premier déploiement tardif fait découvrir les problèmes d'hébergement à la fin | Envoyer une page vide sur l'hébergeur dès l'initialisation | Modèle site web LOUDEVIA |

## Sites React, Vite et Tailwind 4

Ces pièges sont intégrés aux kits ([kits/](../kits/README.md)) : ceux marqués « contrôlé » sont refusés par `npm run lint` et avant chaque commit ([kits/controles](../kits/controles/README.md)).

| Leçon | Règle retenue | Source |
| --- | --- | --- |
| Une règle CSS écrite hors `@layer` passe devant tous les utilitaires de Tailwind 4, quelle que soit sa précision (un `h3` en `font-sans` resté en serif, une barre transparente malgré `bg-night/70`) | Styles maison dans `@layer base`, `@layer components` ou `@utility` (contrôlé) | Tehei Funéraire, puis Loudevia Games |
| Avec un fond sur `html` et sur `body`, les calques en `z-index` négatif disparaissent | Fond sur `html` seulement (contrôlé) | Loudevia Games |
| Un sélecteur `useStore((s) => s.items.map(...))` crée une valeur à chaque lecture : boucle de rendus, page blanche (erreur React 185) | Lire la valeur stockée, transformer après (contrôlé) | Loudevia Games |
| Copier deux projets voisins à la main les fait diverger (`fichier-unique.mjs` contre `single-file.mjs`, une CI dans l'un et pas dans l'autre) et recopie les erreurs (icône d'un autre logiciel) | Partir d'un kit, générer une icône propre (contrôlé) | Kizuna Games, Loudevia Games, Toile de savoirs, KZ Monteur |
| `hashFiles()` dans le `env` d'un job rend le workflow invalide : la CI ne démarre jamais | Le test va dans le `if` de chaque étape | erp-facturation, tehei-funeraire |
| Un calque `position: fixed` reste limité à un bloc quand un parent animé garde un `transform` | `createPortal(…, document.body)` | Toile de savoirs |

## Offres gratuites et leurs limites

| Service | Limite qui a compté | Source |
| --- | --- | --- |
| GitHub Actions | 2 000 minutes par mois (Windows x2, macOS x10), 500 Mo d'artefacts | LOUDEVIA |
| Vercel Hobby | Cron Jobs une fois par jour au plus (refusé au déploiement sinon), fonctions limitées à 60 secondes | Cetavi |
| Supabase Free | Deux projets actifs par compte ; un projet sans activité est mis en pause au bout d'une semaine | pharmahub (Cetavi mis en pause pour libérer la place) |
| Firestore (Firebase Spark) | 50 000 lectures par jour : un seul utilisateur malveillant peut couper le service | WTFast |
| EAS (Expo) | Nombre de builds cloud limité par mois ; `eas build --local` construit sur le PC | WTFast |

## Secrets et clés

| Leçon | Règle retenue | Source |
| --- | --- | --- |
| Une clé qui ne sert qu'au build (Google Places) n'a rien à faire dans le navigateur | Pas de préfixe `VITE_` ; elle reste dans les secrets GitHub et n'est lue que par le script de build | GazelleTransports |
| Une clé « publique par nature » (Web3Forms, Supabase publishable) reste quand même hors du dépôt | `.env.local` et secrets GitHub ; le workflow s'arrête avec un message clair si elle manque | GazelleTransports, LAGames |
| Les identifiants FTP, SFTP, OVH, Ionos ou Google se retrouvent vite dans une doc | La doc dit où les trouver, jamais leur valeur | Kizuna-Sekai |
| Une règle écrite dans `REVIEW.md` ne protège que si une relecture a lieu | Les règles vérifiables sans IA (secret, clé `VITE_`, workflow, `.env.example`, modèle Claude, `noindex`) sont refusées par `scripts/verifier-pieges.ts` avant chaque commit ([kits/controles](../kits/controles/README.md)) | Best-README-Template |

## Applications mobiles

| Leçon | Règle retenue | Source |
| --- | --- | --- |
| Le nom de package Android ne peut plus changer une fois l'app créée dans Play Console | Choisir l'identifiant définitif avant le premier envoi ; seul le nom affiché peut changer | WTFast |
| Le tout premier AAB ne peut pas partir par l'API | L'envoyer à la main dans Play Console, puis EAS Submit | Dossier technique LOUDEVIA § 8.6 |
| Des réglages enregistrés mais jamais lus par le code passent inaperçus | Relire le code de bout en bout avant un test fermé (audit de 59 points sur BlindzRun) | WTFast |

## Paiement

| Leçon | Règle retenue | Source |
| --- | --- | --- |
| Stripe n'accepte pas toutes les entreprises (exemple : Polynésie française) | Vérifier le pays du client avant de choisir le prestataire ; paiement derrière une interface (`PaymentProvider`) pour pouvoir changer | pharmahub |

## Outils Claude

| Leçon | Règle retenue | Source |
| --- | --- | --- |
| Anthropic retire d'anciens modèles de l'API (Sonnet 4.5 le 30 novembre 2026) : un nom de modèle écrit en dur fait échouer l'appli sans prévenir | Nom du modèle dans une seule constante ; `/claude-api harness-audit` après chaque annonce de retrait | Veille du 9 décembre 2026 |
| Depuis Claude Code 2.1.334, l'auto-compactage se déclenche vers 400K tokens au lieu de 1M | Garder le réglage par défaut (moins cher) ; `/autocompact 1M` seulement pour une très longue session où le détail compte | Changelog Claude Code |
| Code Mode (expérimental) économise environ 17 % du coût réel, mais seulement dans le terminal, et il coupe Claude in Chrome | À essayer sur une longue session locale, pas en session cloud | Veille du 9 décembre 2026 |
| `/ship` et `/steward` relancent les checks en échec pendant qu'ils surveillent une PR, donc consomment des minutes Actions | Consignes dans `.claude/skills/steward/SKILL.md` : lint et build en local avant chaque push, une seule relance | Modèle Best-README-Template |
