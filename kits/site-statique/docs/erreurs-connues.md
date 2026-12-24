# Erreurs connues

À lire avant tout débogage. Dès qu'une erreur est corrigée, ajouter une ligne dans le même commit. Si un contrôle automatique peut l'attraper, le proposer pour `kits/controles/verifier-pieges.ts` de Best-README-Template (source partagée, recopiée dans `scripts/`).

| Date | Symptôme | Cause | Correctif ou règle |
| --- | --- | --- | --- |
| | | | |

## Pièges de la stack (hérités du kit)

Déjà rencontrés sur d'autres projets ; ceux marqués « contrôlé » sont refusés par `npm run lint` et par le hook git avant chaque commit (règles détaillées dans `kits/controles/README.md` de Best-README-Template).

| Symptôme | Cause | Règle | Contrôle |
| --- | --- | --- | --- |
| Un utilitaire Tailwind (`font-sans`, `bg-night/70`) reste sans effet (Tehei, Loudevia Games) | Règle CSS hors couche : elle passe devant toutes les couches de Tailwind 4 | Styles maison dans `@layer base`, `@layer components` ou `@utility` | Contrôlé |
| Fond animé ou calque décoratif invisible, page unie (Loudevia Games) | Fond déclaré sur `html` et sur `body` : les calques en `z-index` négatif passent sous celui de `body` | Fond sur `html` seulement | Contrôlé |
| Page blanche, erreur React 185 (boucle de mises à jour) (Loudevia Games) | Sélecteur `useStore` qui crée un tableau ou un objet à chaque lecture | Lire la valeur stockée, transformer après | Contrôlé |
| Site indexé par erreur | Balise `noindex` retirée ou oubliée | Privé par défaut jusqu'à demande de Lounes | Contrôlé |
| Clé secrète publiée (dépôt ou JavaScript du site) | Secret écrit dans un fichier commité, ou nom secret derrière `VITE_` | Secrets dans `.env.local` et les secrets de l'hébergeur ; `VITE_` pour les valeurs publiques seulement | Contrôlé |
| Quota GitHub Actions vidé | Workflow sur `push` ou `schedule`, job sans `timeout-minutes`, machine Windows ou macOS | CI sur PR, déploiement à la demande | Contrôlé |
| Variable oubliée par la personne qui clone | Variable lue dans le code mais absente de `.env.example` | Toute variable ajoutée sans valeur à `.env.example` | Contrôlé |
| Appel Claude refusé après le retrait d'un modèle | Nom de modèle écrit à plusieurs endroits, ou modèle retiré | Une seule constante (`modeles-claude: source unique`) | Contrôlé |
| Le logiciel ou le site s'affiche avec l'icône d'un autre projet (KZ Monteur avec celle de Sentinelle) | Icône copiée d'un projet voisin | Icône propre dès la première PR (`creer-projet.ts` en génère une) | Contrôlé |
| Sur téléphone, la page défile de côté (Toile de savoirs) | Un halo ou une décoration déborde | `overflow-x: clip` sur `html, body` (déjà dans `index.css`), pas `hidden` qui casse `sticky` | Base du kit |
| Calque plein écran limité à un bloc (Toile de savoirs) | Un parent animé garde un `transform` et devient le repère des `position: fixed` | `Overlay` ou `createPortal(…, document.body)` | Base du kit |
| `dist/index.html` ouvert d'un double-clic reste blanc (Toile de savoirs) | Les modules JS ne se chargent pas en `file://` | `npm run build:fichier`, ou un serveur (`npm run preview`) | Base du kit |
| `vite preview` sert l'accueil partout et fausse le test d'un site pré-rendu (Kizuna-Sekai) | Repli SPA de `vite preview` | Tester `dist/` avec `python3 -m http.server` | À la main |
| Worker refusé (« Classic web workers are not supported ») (Toile de savoirs) | Un worker importé en `?worker&inline` est classique | `new Worker(new URL("./worker.ts", import.meta.url), { type: "module" })`, vérifié dans le build | À la main |
| GitHub Actions ne démarre plus sur aucun dépôt privé (LOUDEVIA) | Quota de minutes partagé épuisé | CI sur PR seulement, `timeout-minutes`, déploiement depuis le PC | CI du modèle |
