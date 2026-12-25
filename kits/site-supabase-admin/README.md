# __NOM__

[Ce que fait le projet en une phrase, pour qui.]

Site pré-rendu avec administration (Vite + Supabase), privé (non indexé), créé depuis le kit `site-supabase-admin` de Best-README-Template.

## Démarrer

```bash
npm ci
cp .env.example .env.local   # puis remplir (le site marche sans, le formulaire et /admin/ le disent)
npm run dev                  # http://localhost:__PORT__
npm run lint                 # TypeScript + contrôle des pièges connus
npm test                     # Vitest
npm run build                # dist/ pré-rendu, une page HTML par route
npm run preview              # sert dist/ comme en ligne (404 réels)
npm run verifier-site        # Playwright local (une fois : npx playwright install chromium)
```

Node 22.18 ou plus. Documentation : [docs/README.md](docs/README.md). Consignes pour Claude : [CLAUDE.md](CLAUDE.md).
