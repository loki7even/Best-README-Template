# Plans de chantier

Un fichier par gros chantier (plusieurs fichiers ou plusieurs sessions), nommé `AAAA-MM-JJ-sujet.md`, rédigé avec la skill `plan-de-chantier`. Le plan est versionné avec le code : une session cloud repart d'un clone neuf, c'est lui qui garde le fil.

Pour un correctif ou un petit changement, pas de plan : on fait directement.

Modèle :

```markdown
# <Sujet> : plan

**But :** une phrase.
**Approche :** deux ou trois phrases.
**Contraintes :** règles du CLAUDE.md qui s'appliquent.

## Fichiers
- Créer : `src/…`
- Modifier : `src/…`

## Tâches
### 1. <Nom>
- [ ] Ce qui est fait, avec les noms exacts.
- [ ] Vérification : commande et résultat attendu.
- [ ] Commit : `feat: …`

## Journal
- Décision : quoi — pourquoi — risque si c'est faux.
```
