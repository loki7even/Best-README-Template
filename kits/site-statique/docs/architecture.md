# Architecture

## Vue d'ensemble

Site statique : `npm run build` produit `dist/`, à envoyer tel quel chez l'hébergeur. Aucun serveur à nous, aucune clé secrète.

- **Routes par ancre** (`src/lib/router.ts`) : `#/a-propos` marche dans n'importe quel dossier, sur un sous-domaine et dans le fichier unique, sans réécriture côté serveur.
- **État** (`src/lib/store.ts`) : un petit store branché sur `useSyncExternalStore`, gardé dans le `localStorage` sous la clé `__ID__.state.v1`. Changer la forme de l'état = passer à `v2` ou compléter dans `parseState`.
- **Styles** : Tailwind 4, couleurs dans `@theme` de `src/index.css`, styles maison dans des couches.
- **Fichier unique** (`scripts/fichier-unique.ts`) : JS, CSS et icône intégrés dans `dist/__ID__.html`, pour l'envoyer à quelqu'un sans hébergement.
- **Contrôle des pièges** (`scripts/verifier-pieges.ts`, copie de `kits/controles` de Best-README-Template) : lancé par `npm run lint`, donc par la CI et par `npm run build`, et sur les fichiers indexés avant chaque commit.
- **Hooks git** (`lefthook.yml`) : installés par `npm install` ; pièges avant chaque commit, lint, tests et build avant chaque push. Passer outre : `LEFTHOOK=0 git push`, à dire dans la PR.

## Données

[Modèle de données du projet, fichiers de `content/` validés par Zod s'il y en a.]
