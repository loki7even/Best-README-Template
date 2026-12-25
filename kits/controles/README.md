# Contrôles sans IA

Ce qui vérifie un projet de Lounes à chaque commit et à chaque push, sur le PC ou en session Claude, sans appel à un modèle ni minute GitHub Actions. Les pièges déjà payés sur un projet sont bloqués dans tous les suivants.

| Fichier | Rôle | Où il va dans un projet |
| --- | --- | --- |
| [verifier-pieges.ts](verifier-pieges.ts) | Contrôle des pièges connus, sans dépendance (Node 22.18 ou plus) | `scripts/verifier-pieges.ts`, lancé par `npm run lint` |
| [lefthook.yml](lefthook.yml) | Hooks git : pièges sur les fichiers indexés avant chaque commit ; lint, tests et build avant chaque push | `lefthook.yml` à la racine |
| [verifier-site/](verifier-site/) | Suite Playwright locale : chaque route du site vérifiée (200, `h1`, titre, `noindex`, SEO des pages publiques, liens, console, sans JavaScript, captures) | `playwright.config.ts` à la racine, le reste dans `e2e/` ; `npm run verifier-site` |
| [tests/](tests/) | Tests du contrôle et des parties de verifier-site sans navigateur (`node --test`) | Restent ici |

`kits/creer-projet.ts` recopie les deux premiers dans chaque nouveau projet. Un dépôt existant ne les reçoit que si Lounes le demande, dépôt par dépôt (voir « Adopter dans un dépôt existant »).

## Règles

Chaque message donne la cause, puis le correctif : il est écrit pour qu'un agent le corrige sans autre contexte. Format : `fichier:ligne [règle] message`.

| Règle | Ce qui est refusé | D'où vient le piège |
| --- | --- | --- |
| `secret-commite` | Clé Claude, Stripe (`sk_`, `rk_`, `whsec_`), Resend, Supabase (`sb_secret_`, JWT `service_role` décodé), GitHub, AWS, Google, clé privée, mot de passe FTP / SFTP / OVH / Ionos en clair ; fichier `.env*` (hors `.env.example`), `.pem`, `.keystore`, `.jks` suivi par git | `REVIEW.md`, Kizuna-Sekai (identifiants dans une doc) |
| `cle-serveur-exposee` | Nom secret derrière `VITE_`, `NEXT_PUBLIC_` ou `EXPO_PUBLIC_` (partout, `.env.example` compris) ; clé serveur connue lue dans un fichier `"use client"` ou sous `src/` d'un site Vite | `REVIEW.md`, GazelleTransports |
| `workflow-actions` | Déclencheur `push` sur `main` (ou sans filtre de branche), `schedule`, job sans `timeout-minutes`, machine Windows ou macOS hors `workflow_dispatch` | LOUDEVIA (quota épuisé, novembre 2026) |
| `env-absente` | Variable lue (`import.meta.env`, `process.env`, `Deno.env.get`, `env::var`) mais absente de `.env.example` ; les variables injectées par Supabase dans les Edge Functions sont acceptées | `REVIEW.md` |
| `modele-claude` | Modèle retiré ou déprécié (liste du 24/12/2026) ; nom de modèle écrit dans plusieurs fichiers alors qu'il doit vivre dans une seule constante | Leçon du 9 décembre 2026 (modèles retirés) |
| `noindex-absent` | `index.html` sans `noindex` ; page Next.js (`app/**/page.tsx`) sans `robots: { index: false }`, ni dans la page ni dans le layout racine | Règle « privé par défaut » |
| `css-hors-couche` | Règle CSS hors `@layer` dans `src/**/*.css` (Tailwind 4) | Tehei, Loudevia Games |
| `fond-html-body` | Fond déclaré sur `html` et sur `body` | Loudevia Games |
| `selecteur-instable` | Sélecteur `use…Store` qui crée un tableau ou un objet | Loudevia Games (erreur React 185) |
| `icone-du-kit` | Icône du kit laissée dans `public/icon.svg` | KZ Monteur |

Seuls les fichiers suivis par git (et les nouveaux non ignorés) sont lus : un `.env.local` ignoré n'est jamais signalé. Les fichiers de tests ne sont contrôlés que pour les secrets (leurs exemples de mauvais code ne comptent pas).

## Exceptions et réglages

- Exception ponctuelle, avec sa raison, sur la ligne ou juste au-dessus : `// pieges-ignorer: workflow-actions accord de Lounes du 24/12/2026` (`#` dans un YAML). Les marqueurs historiques restent valables : `/* hors-couche: … */`, `/* fond-body: … */`, `<!-- public-demande: date -->`.
- `.env` suivi volontairement (valeurs publiques par conception) : `# pieges-ignorer: secret-commite raison` dans ses cinq premières lignes ; son contenu reste contrôlé.
- Dépôt à plusieurs projets : chaque fichier suit le `.env.example` le plus proche, et la constante des modèles Claude est comptée par projet (dossier qui a un `package.json`, `Cargo.toml`, `deno.json` ou `pyproject.toml` ; toutes les Edge Functions ensemble) et par langage.
- Constante unique des modèles Claude : le fichier qui la porte contient le commentaire `modeles-claude: source unique`.
- Réglages du projet, dans `pieges.config.json` à la racine (facultatif) :

```json
{
  "ignorer": ["vendor/", "tests/fixtures/"],
  "desactiver": ["css-hors-couche"],
  "envIgnorees": ["VERCEL_URL"]
}
```

## Commandes

```bash
node scripts/verifier-pieges.ts                        # tout le projet (dossier courant)
node scripts/verifier-pieges.ts --fichiers a.ts b.yml  # seulement ces fichiers (hook pre-commit)
node scripts/verifier-pieges.ts --json                 # sortie lisible par un script
node --test "kits/controles/tests/*.test.ts"           # tests, depuis Best-README-Template
```

## Hooks git avec lefthook

`npm install` installe les hooks tout seul (script postinstall du paquet `lefthook`). La CI pose `CI=true`, ce qui empêche cette installation sur GitHub Actions. Modifier `lefthook.yml` ne demande pas de réinstaller : il est relu à chaque hook.

- **Avant chaque commit** : `verifier-pieges` sur les fichiers indexés, en moins d'une seconde.
- **Avant chaque push** : `npm run lint`, `npm test`, `npm run build`, arrêt au premier échec. C'est ce qui remplace la CI quand le quota Actions est épuisé.
- Passer outre, exceptionnellement et en le disant dans la PR : `LEFTHOOK=0 git push`.

### Sous Windows

1. Git for Windows doit être installé (il fournit le `sh` qui lance les hooks, y compris depuis GitHub Desktop et VS Code).
2. Dans le dossier du projet : `npm install`. Le paquet télécharge le binaire `lefthook-windows-x64` et écrit les hooks dans `.git/hooks`.
3. Vérifier : `npx lefthook run pre-commit` doit afficher « Pièges connus : aucun détecté ».
4. Si `core.hooksPath` est déjà réglé (ancien outil de hooks), lefthook refuse de s'installer : lancer une fois `npx lefthook install --reset-hooks-path`.
5. Antivirus qui bloque le binaire : autoriser `node_modules\lefthook-windows-x64\bin\lefthook.exe`, puis relancer `npx lefthook install`.

## Suite verifier-site (Playwright, en local)

`npm run verifier-site` construit le site, sert `dist/` avec un petit serveur statique qui répond 404 aux adresses absentes (pas `vite preview`, qui renvoie l'accueil partout), puis vérifie chaque route. Jamais dans GitHub Actions sans accord de Lounes : c'est un contrôle du PC ou de la session Claude, avant une PR ou une mise en ligne.

| Vérification | Pages concernées |
| --- | --- |
| Réponse 200, exactement un `h1`, un `<title>` | Toutes |
| `noindex` (balise ou en-tête `X-Robots-Tag`) | Pages privées, c'est-à-dire toutes sauf celles listées dans `publiques` |
| Pas de `noindex`, meta description, URL canonique, `og:image` | Pages de `publiques` (publication demandée par Lounes) |
| Titres et descriptions différents d'une page à l'autre | Pages distinctes (pas les routes par ancre) |
| Liens internes qui répondent, aucune erreur dans la console, pas de défilement de côté | Toutes |
| Contenu lisible sans JavaScript | Pages distinctes, sauf `"sansJavaScript": false` |
| Captures à 412 et 1 366 px dans `test-results/` | Toutes |

Routes : `routes` de `verifier-site.json`, sinon le sitemap de `dist/`, sinon l'accueil seul.

```json
{
  "routes": ["/", "/contact", "/mentions-legales"],
  "publiques": ["/"],
  "sansJavaScript": true,
  "consoleIgnoree": ["Download the React DevTools"]
}
```

```bash
npx playwright install chromium                                  # une fois par PC
npm run verifier-site                                            # construit, sert dist/, vérifie
VERIFIER_SITE_URL=http://localhost:3000 npm run verifier-site    # serveur déjà lancé (Next.js : npm run build && npm start)
CHROMIUM_PATH=/opt/pw-browsers/chromium npm run verifier-site    # session Claude cloud (navigateur préinstallé)
```

Références visuelles : `VERIFIER_SITE_VISUEL=1 npx playwright test --update-snapshots` les crée dans `e2e/references/`, puis `VERIFIER_SITE_VISUEL=1 npm run verifier-site` compare. Elles dépendent du système (polices, rendu) : les prendre et les comparer sur le même PC Windows, jamais en session cloud ni en CI.

## Adopter dans un dépôt existant

À faire seulement quand Lounes le demande pour ce dépôt, dans une PR à part :

1. Copier `verifier-pieges.ts` dans `scripts/`, et `lefthook.yml` à la racine.
2. `package.json` : ajouter `&& node scripts/verifier-pieges.ts` au script `lint`, puis `npm i -D lefthook`.
3. Lancer `node scripts/verifier-pieges.ts` : corriger les vrais problèmes, et pour les exceptions voulues, commentaire `pieges-ignorer` ou `pieges.config.json`.
4. verifier-site (facultatif) : copier `verifier-site/playwright.config.ts` à la racine et les trois autres fichiers dans `e2e/`, `npm i -D @playwright/test`, script `"verifier-site": "playwright test"`, ajouter `e2e` et `playwright.config.ts` à l'`include` du `tsconfig.json`, et écrire `verifier-site.json`.
5. Si le dépôt avait déjà son propre `verifier-pieges.ts` (traiteur-algerien), le remplacer : les cinq règles d'origine y sont, sous les mêmes noms de fonctions.

## Ajouter une règle

1. Une fonction exportée dans `verifier-pieges.ts` qui renvoie des `Probleme` avec un identifiant de règle, un message « cause. Correctif : … » et le projet où le piège a coûté du temps.
2. Un test qui attrape le piège et un test qui laisse passer le bon code, dans `tests/verifier-pieges.test.ts` (faux secrets assemblés à l'exécution, sinon la protection des secrets de GitHub bloque le push).
3. Une ligne dans le tableau ci-dessus et dans [docs/lecons-projets.md](../../docs/lecons-projets.md).
4. `node --test "kits/controles/tests/*.test.ts"`, puis un projet généré : `node kits/creer-projet.ts site-statique /tmp/essai --nom "Essai"`, `npm install && npm run lint`.

Pistes écartées pour l'instant : plugins JS d'oxlint (encore en alpha, problème de mémoire sous Windows) ; ast-grep pour les motifs Rust, à ajouter quand un piège Rust se répète.
