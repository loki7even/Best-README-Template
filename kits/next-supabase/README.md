# __NOM__

[Ce que fait le projet en une phrase, pour qui.]

Site Next.js + Supabase privé (non indexé), créé depuis le kit `next-supabase` de Best-README-Template.

## Démarrer

```bash
npm ci
cp .env.example .env.local   # puis remplir (Supabase au minimum ; PAYMENT_PROVIDER=fictif suffit pour commencer)
npm run dev                  # http://localhost:__PORT__
npm run lint                 # TypeScript + contrôle des pièges connus
npm test                     # Vitest
npm run build
npm run verifier-site        # Playwright local (une fois : npx playwright install chromium)
```

Node 22.18 ou plus. Documentation : [docs/README.md](docs/README.md). Consignes pour Claude : [CLAUDE.md](CLAUDE.md).
