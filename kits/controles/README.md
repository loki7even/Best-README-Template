# Contrôles sans IA

Ce qui vérifie un projet de Lounes à chaque commit et à chaque push, sur le PC ou en session Claude, sans appel à un modèle ni minute GitHub Actions. Les pièges déjà payés sur un projet sont bloqués dans tous les suivants.

| Fichier | Rôle | Où il va dans un projet |
| --- | --- | --- |
| [verifier-pieges.ts](verifier-pieges.ts) | Contrôle des pièges connus, sans dépendance (Node 22.18 ou plus) | `scripts/verifier-pieges.ts`, lancé par `npm run lint` |
| [lefthook.yml](lefthook.yml) | Hooks git : pièges sur les fichiers indexés avant chaque commit ; lint, tests et build avant chaque push | `lefthook.yml` à la racine |
| [tests/](tests/) | Tests du contrôle (`node --test`) | Restent ici |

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

## Adopter dans un dépôt existant

À faire seulement quand Lounes le demande pour ce dépôt, dans une PR à part :

1. Copier `verifier-pieges.ts` dans `scripts/`, et `lefthook.yml` à la racine.
2. `package.json` : ajouter `&& node scripts/verifier-pieges.ts` au script `lint`, puis `npm i -D lefthook`.
3. Lancer `node scripts/verifier-pieges.ts` : corriger les vrais problèmes, et pour les exceptions voulues, commentaire `pieges-ignorer` ou `pieges.config.json`.
4. Si le dépôt avait déjà son propre `verifier-pieges.ts` (traiteur-algerien), le remplacer : les cinq règles d'origine y sont, sous les mêmes noms de fonctions.

## Ajouter une règle

1. Une fonction exportée dans `verifier-pieges.ts` qui renvoie des `Probleme` avec un identifiant de règle, un message « cause. Correctif : … » et le projet où le piège a coûté du temps.
2. Un test qui attrape le piège et un test qui laisse passer le bon code, dans `tests/verifier-pieges.test.ts` (faux secrets assemblés à l'exécution, sinon la protection des secrets de GitHub bloque le push).
3. Une ligne dans le tableau ci-dessus et dans [docs/lecons-projets.md](../../docs/lecons-projets.md).
4. `node --test "kits/controles/tests/*.test.ts"`, puis un projet généré : `node kits/creer-projet.ts site-statique /tmp/essai --nom "Essai"`, `npm install && npm run lint`.

Pistes écartées pour l'instant : plugins JS d'oxlint (encore en alpha, problème de mémoire sous Windows) ; ast-grep pour les motifs Rust, à ajouter quand un piège Rust se répète.
