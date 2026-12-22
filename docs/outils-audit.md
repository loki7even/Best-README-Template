# Outils Claude : plugins par type de projet et audits ponctuels

Ce guide dit quels plugins activer selon le projet, et quels audits lancer à la main de temps en temps. Règle commune : on préfère ce qui est versionné dans le dépôt ou lancé une fois, à ce qui reste chargé en permanence dans le contexte ou qui vit hors du dépôt (perdu en session cloud). Veille du 21 décembre 2026.

## Plugins à ajouter dans `enabledPlugins` selon le projet

Le modèle active déjà les plugins communs (`code-review`, `security-guidance`, `frontend-design`, `context7`, `claude-md-management`, `commit-commands`). Ajouter dans `.claude/settings.json` ceux qui correspondent à la stack :

| Type de projet | Plugins à ajouter (`<nom>@claude-plugins-official`) | Pourquoi |
| --- | --- | --- |
| Site vitrine Vite | `modern-web-guidance` | Guides des équipes Chrome, Edge, Firefox et MDN : API natives du navigateur plutôt que JavaScript ou bibliothèques lourdes |
| Next.js + Supabase + Vercel | `supabase`, `vercel`, et selon les services `stripe`, `resend` | Skills et serveurs MCP officiels de chaque service |
| Application Expo | `expo`, et `firebase` si le projet l'utilise | Skills officielles EAS, Expo Router, montée de SDK |

Ne pas ajouter de catalogues génériques d'agents (wshobson/agents, awesome-claude-code-subagents…) : beaucoup de contexte pour peu de gain.

## Audits ponctuels

À lancer à la main, une fois, avant une mise en ligne importante ou quand le besoin se présente. Aucun ne doit tourner dans GitHub Actions (quota de minutes partagé, voir [quota-github-actions.md](quota-github-actions.md)).

| Quand | Outil | Commande ou installation | Ce qu'il donne |
| --- | --- | --- | --- |
| Une fois par mois, sur le PC | Plugin `session-report` (Anthropic) | `/plugin install session-report@claude-plugins-official` | Rapport HTML des sessions : tokens, cache, sous-agents, prompts les plus chers. Lit `~/.claude/projects`, donc PC seulement |
| Avant la mise en ligne d'un site | `modern-web-guidance` | `npx modern-web-guidance@latest legacy-scan .` | Liste du code remplaçable par des fonctions natives du navigateur |
| Avant la mise en ligne d'un site | Skill `web-design-guidelines` ([vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)) | `npx skills add vercel-labs/agent-skills` | Plus de 100 règles d'accessibilité, formulaires, images et animations ; complète la skill `site-mise-en-ligne` |
| Projet Vercel en production | Skill `vercel-optimize` (même dépôt) | Idem | Audit coût et performance classé à partir des métriques Vercel |
| Projet Next.js ou React | Skill `react-best-practices` (même dépôt) | Idem | Plus de 40 règles de performance React et Next.js classées par impact |
| Avant une sortie mobile (Firebase) | Plugin `firebase-apk-scanner` ([trailofbits/skills](https://github.com/trailofbits/skills)) | `/plugin marketplace add trailofbits/skills` puis installer le plugin | Failles de configuration Firebase dans l'APK |
| Une fois par trimestre | Plugin `supply-chain-risk-auditor` (même dépôt) | Idem | Dépendances npm abandonnées, à scripts d'installation ou concentrées sur un seul éditeur |
| Avant la mise en ligne d'un projet avec paiement ou données sensibles | Plugin `claude-security` (Anthropic) | `/plugin install claude-security@claude-plugins-official` | Équipe d'agents qui cherche les failles exploitables et conteste chaque trouvaille. Coûteux en tokens : une fois, à la main, jamais sa GitHub Action |

Les skills installées avec `npx skills add` dans `.claude/skills/` d'un dépôt sont versionnées : les retirer après l'audit si elles ne servent plus, pour ne pas alourdir le contexte.

## Écartés (ne pas reproposer sans fait nouveau)

| Outil | Raison |
| --- | --- |
| context-mode (mksglu) | Index dans `~/.context-mode`, perdu en session cloud ; 9 outils MCP en plus ; licence non libre (ELv2) |
| claude-code-security-review (GitHub Action) | Tourne à chaque PR : contraire à l'économie de minutes. `/security-review` fait la même chose en local |
| Superpowers, Everything Claude Code | Évalués en novembre 2026, adaptés en skills perso quand c'était utile |
