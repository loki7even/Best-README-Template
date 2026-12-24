// Suite verifier-site (Playwright Test, en local seulement : jamais dans GitHub Actions sans accord de Lounes).
// Source : Best-README-Template/kits/controles/verifier-site. Réglages du site : verifier-site.json à la racine.
//   npm run verifier-site                       construit, sert dist/ et vérifie chaque route
//   VERIFIER_SITE_URL=http://localhost:3000 npm run verifier-site   vérifie un serveur déjà lancé (Next.js, préproduction)
//   VERIFIER_SITE_VISUEL=1 npm run verifier-site                     compare aussi aux références visuelles (PC seulement)
import { defineConfig, devices } from "@playwright/test";
import { lireReglagesSite } from "./e2e/routes.ts";

const url = process.env.VERIFIER_SITE_URL;
const port = Number(process.env.VERIFIER_SITE_PORT ?? 4173);
// Commande qui sert le site construit ; {port} est remplacé. Next.js : "npm run build && npx next start -p {port}"
const serveur = (lireReglagesSite(process.cwd()).serveur ?? "npm run build && node e2e/servir.ts dist {port}").replaceAll("{port}", String(port));

export default defineConfig({
  testDir: "e2e",
  testMatch: /\.pw\.ts$/, // pas .spec.ts : Vitest les prendrait pour les siens
  outputDir: "test-results",
  snapshotPathTemplate: "e2e/references/{arg}-{projectName}{ext}",
  fullyParallel: true,
  timeout: 30_000,
  reporter: [["list"]],
  use: {
    baseURL: url ?? `http://127.0.0.1:${port}`,
    // Navigateur imposé (session cloud) : CHROMIUM_PATH=/opt/pw-browsers/chromium
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: url
    ? undefined
    : { command: serveur, url: `http://127.0.0.1:${port}`, reuseExistingServer: true, timeout: 180_000 },
});
