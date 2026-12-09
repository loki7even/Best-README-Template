---
name: steward
description: Consignes de ce dépôt pour /ship, /steward et PR Steward quand Claude surveille une pull request (CI, commentaires, conflits).
---

# Surveiller une pull request dans ce dépôt

Le quota de minutes GitHub Actions est partagé entre tous les dépôts privés de Lounes (voir `docs/quota-github-actions.md`).

- Avant de pousser un correctif, lancer en local `npm run lint` puis `npm run build` et ne pousser que si les deux passent : chaque push relance la CI.
- Regrouper les corrections en un seul push plutôt qu'un push par commentaire.
- Ne relancer un check en échec qu'une seule fois, et seulement si l'échec ne vient pas du code (réseau, service GitHub). Sinon, corriger le code.
- Ne jamais lancer un workflow de déploiement (`deploy*.yml`) : la mise en ligne se fait à la demande de Lounes.
- Une erreur corrigée va dans `docs/erreurs-connues.md`, dans le même commit.
- Répondre aux commentaires en français.
