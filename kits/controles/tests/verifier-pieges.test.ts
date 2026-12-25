// Tests du contrôle partagé : chaque règle attrape le piège déjà vu et laisse passer le bon code.
// Lancer : node --test kits/controles/tests/   (Node 22.18 ou plus, aucune installation)
// Les faux secrets sont assemblés à l'exécution : écrits en entier, ils feraient échouer le contrôle
// de ce dépôt et la protection des secrets de GitHub au push.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  clePublique,
  cleServeurCoteClient,
  cssHorsCouche,
  envAbsentes,
  fichierSecret,
  fondHtmlEtBody,
  iconeDuKit,
  modelesClaude,
  noindexAbsent,
  noindexNext,
  secretsCommites,
  selecteurInstable,
  verifier,
  workflowActions,
} from "../verifier-pieges.ts";

const j = (...p: string[]) => p.join("");
const x = (n: number) => "a1B2".repeat(n).slice(0, n);
const lignes = (p: { ligne: number }[]) => p.map((q) => q.ligne);

describe("CSS hors couche (Tehei, Loudevia Games)", () => {
  it("refuse une règle de balise ou de classe hors @layer", () => {
    const css = `@import "tailwindcss";\n\nh1, h2, h3 { font-family: serif; }\n.glass { background: rgb(0 0 0 / 0.3); }`;
    assert.deepEqual(lignes(cssHorsCouche("a.css", css)), [3, 4]);
  });
  it("accepte @theme, @layer, @utility, @keyframes et une exception commentée", () => {
    const css = `@import "tailwindcss";\n@theme { --color-a: red; }\n@layer base { h1 { color: red; } }\n@utility glass { backdrop-filter: blur(8px); }\n@keyframes pop { from { opacity: 0 } }\n/* hors-couche: bibliothèque tierce */\n.leaflet-pane { z-index: 1; }`;
    assert.deepEqual(cssHorsCouche("a.css", css), []);
  });
});

describe("fond sur html et body (Loudevia Games)", () => {
  it("refuse le fond déclaré sur les deux, accepte html seul", () => {
    assert.equal(fondHtmlEtBody("a.css", "html { background: #000 } body { background-color: #111 }").length, 1);
    assert.deepEqual(fondHtmlEtBody("a.css", "@layer base { html { background: #000 } body { color: white } }"), []);
  });
});

describe("sélecteur de store instable (Loudevia Games)", () => {
  it("refuse un tableau créé dans le sélecteur, accepte la valeur stockée", () => {
    assert.equal(selecteurInstable("a.tsx", "const n = useStore((s) => s.players.map((p) => p.name));").length, 1);
    assert.deepEqual(selecteurInstable("a.tsx", "const p = useStore((s) => s.players);"), []);
  });
});

describe("privé par défaut", () => {
  it("exige noindex dans index.html sauf mise en public demandée", () => {
    assert.equal(noindexAbsent("index.html", "<head></head>").length, 1);
    assert.deepEqual(noindexAbsent("index.html", '<meta name="robots" content="noindex, nofollow" />'), []);
    assert.deepEqual(noindexAbsent("index.html", "<!-- public-demande: 24/12/2026 -->"), []);
  });
  it("Next.js : layout racine en noindex suffit, sinon chaque page", () => {
    const page = { fichier: "app/contact/page.tsx", source: "export default function P() { return null }" };
    assert.equal(noindexNext([page]).length, 1);
    assert.deepEqual(noindexNext([page, { fichier: "app/layout.tsx", source: "export const metadata = { robots: { index: false, follow: false } };" }]), []);
    assert.deepEqual(noindexNext([{ fichier: "src/app/page.tsx", source: "export const metadata = { robots: 'noindex' };" }]), []);
    assert.deepEqual(noindexNext([{ fichier: "app/page.tsx", source: "// public-demande: 24/12/2026\nexport default 1" }]), []);
  });
  it("refuse l'icône du kit", () => {
    assert.equal(iconeDuKit("icon.svg", '<svg data-kit-modele="1"></svg>').length, 1);
  });
});

describe("secret commité", () => {
  it("attrape les formats connus", () => {
    const secrets = [
      j("sk-ant-", "api03-", x(40)),
      j("sk_", "live_", x(24)),
      j("whsec_", x(32)),
      j("re_", x(9), "_", x(20)),
      j("sb_secret_", x(30)),
      j("gh", "p_", x(36)),
      j("AKIA", "ABCDEFGHIJKLMNOP"),
      j("-----BEGIN ", "PRIVATE KEY-----"),
      j("FTP_", "PASSWORD=", "Tr0ub4dor&3"),
    ];
    for (const s of secrets) assert.equal(secretsCommites("a.ts", `const k = "${s}";`).length, 1, s);
  });
  it("décode le JWT Supabase : service_role refusé, anon accepté", () => {
    const jwt = (role: string) => [{ alg: "HS256" }, { iss: "supabase", role }].map((o) => Buffer.from(JSON.stringify(o)).toString("base64url")).join(".") + "." + x(43);
    assert.equal(secretsCommites("a.ts", jwt("service_role")).length, 1);
    assert.deepEqual(secretsCommites("a.ts", jwt("anon")), []);
  });
  it("laisse passer les références et les noms vides", () => {
    const ok = "FTP_PASSWORD: ${{ secrets.FTP_PASSWORD }}\nSFTP_PASSWORD=\nOVH_PASSWORD=<mot de passe>\nSTRIPE_SECRET_KEY=\nconst k = process.env.STRIPE_SECRET_KEY;";
    assert.deepEqual(secretsCommites("a.yml", ok), []);
  });
  it("respecte pieges-ignorer", () => {
    assert.deepEqual(secretsCommites("a.ts", `// pieges-ignorer: secret-commite clé de test révoquée\nconst k = "${j("sk_", "test_", x(24))}";`), []);
  });
  it("refuse .env et les clés suivis par git, accepte .env.example", () => {
    for (const f of [".env", ".env.local", "app/.env.production", "android/app/release.keystore", "certs/server.pem"]) assert.equal(fichierSecret(f).length, 1, f);
    for (const f of [".env.example", "src/env.ts", "docs/env.md"]) assert.deepEqual(fichierSecret(f), [], f);
    assert.deepEqual(fichierSecret("app/.env", "# Valeurs publiques par conception\n# pieges-ignorer: secret-commite URL et clé publishable\nVITE_A=1"), []);
  });
});

describe("clé serveur exposée", () => {
  it("refuse un préfixe public sur un nom secret", () => {
    for (const v of ["VITE_SUPABASE_SERVICE_ROLE_KEY", "NEXT_PUBLIC_STRIPE_SECRET_KEY", "VITE_ANTHROPIC_API_KEY", "EXPO_PUBLIC_RESEND_API_KEY", "NEXT_PUBLIC_DATABASE_URL"]) {
      assert.equal(clePublique(".env.example", `${v}=`).length, 1, v);
    }
  });
  it("accepte les clés publiques par nature", () => {
    for (const v of ["VITE_SUPABASE_ANON_KEY", "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", "VITE_SUPABASE_URL", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"]) {
      assert.deepEqual(clePublique(".env.example", `${v}=`), [], v);
    }
  });
  it("refuse une clé serveur lue dans du code client", () => {
    assert.equal(cleServeurCoteClient("src/a.tsx", '"use client";\nconst k = process.env.SUPABASE_SERVICE_ROLE_KEY;').length, 1);
    assert.deepEqual(cleServeurCoteClient("src/a.tsx", "// SUPABASE_SERVICE_ROLE_KEY : jamais ici"), []);
  });
});

describe("workflows GitHub Actions (quota LOUDEVIA)", () => {
  const bon = `name: CI
on:
  pull_request:
  workflow_dispatch:
jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - run: npm ci
`;
  it("accepte la CI du modèle", () => assert.deepEqual(workflowActions("ci.yml", bon), []));

  it("refuse push sur main, push sans filtre et schedule", () => {
    const push = bon.replace("  pull_request:\n", "  push:\n    branches: [main]\n");
    assert.equal(workflowActions("a.yml", push).length, 1);
    assert.equal(workflowActions("a.yml", bon.replace("on:\n  pull_request:\n  workflow_dispatch:", "on: [push, pull_request]")).length, 1);
    assert.equal(workflowActions("a.yml", bon.replace("  workflow_dispatch:\n", "  schedule:\n    - cron: '0 6 * * *'\n")).length, 1);
  });

  it("accepte push sur une branche autre que main ou sur des tags", () => {
    assert.deepEqual(workflowActions("a.yml", bon.replace("  pull_request:\n", "  push:\n    branches: [preprod]\n")), []);
    assert.deepEqual(workflowActions("a.yml", bon.replace("  pull_request:\n", "  push:\n    tags: ['v*']\n")), []);
  });

  it("refuse un job sans timeout-minutes, ignore un workflow réutilisable", () => {
    const sans = bon.replace("    timeout-minutes: 10\n", "");
    assert.deepEqual(lignes(workflowActions("a.yml", sans)), [6]);
    assert.deepEqual(workflowActions("a.yml", sans.replace("    runs-on: ubuntu-latest\n", "    uses: ./.github/workflows/b.yml\n").replace(/    steps:[\s\S]*$/, "")), []);
  });

  it("Windows ou macOS : seulement à la demande", () => {
    const win = bon.replace("ubuntu-latest", "windows-latest");
    assert.equal(workflowActions("a.yml", win).length, 1);
    assert.deepEqual(workflowActions("a.yml", win.replace("  pull_request:\n", "")), []);
    const matrice = bon.replace("    runs-on: ubuntu-latest\n", "    strategy:\n      matrix:\n        os: [ubuntu-latest, macos-14]\n    runs-on: ${{ matrix.os }}\n");
    assert.equal(workflowActions("a.yml", matrice).length, 1);
  });

  it("accepte push sur les branches de travail (branches-ignore: main) et un job Windows gardé par if", () => {
    assert.deepEqual(workflowActions("a.yml", bon.replace("  pull_request:\n", "  push:\n    branches-ignore: [main, \"dependabot/**\"]\n    paths: [\"a.mjs\"]\n")), []);
    assert.equal(workflowActions("a.yml", bon.replace("  pull_request:\n", "  push:\n    branches-ignore: [\"dependabot/**\"]\n")).length, 1);
    const garde = bon.replace("    runs-on: ubuntu-latest\n", "    if: github.event_name == 'workflow_dispatch'\n    runs-on: windows-latest\n");
    assert.deepEqual(workflowActions("a.yml", garde), []);
  });

  it("respecte pieges-ignorer", () => {
    const push = bon.replace("  pull_request:\n", "  push: # pieges-ignorer: workflow-actions accord de Lounes\n    branches: [main]\n");
    assert.deepEqual(workflowActions("a.yml", push), []);
  });
});

describe("variables absentes de .env.example", () => {
  const code = [
    { fichier: "src/lib/supabase.ts", source: "const u = import.meta.env.VITE_SUPABASE_URL;\nconst m = import.meta.env.MODE;" },
    { fichier: "supabase/functions/mail/index.ts", source: 'const k = Deno.env.get("RESEND_API_KEY");\nconst s = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");' },
    { fichier: "app/api/route.ts", source: 'const s = process.env["STRIPE_SECRET_KEY"];' },
    { fichier: "tests/a.test.ts", source: "process.env.TEST_ONLY;" },
  ];
  it("signale chaque variable manquante une fois, ignore les variables fournies", () => {
    const p = envAbsentes(code, "# VITE_SUPABASE_URL=\n");
    assert.deepEqual(p.map((q) => q.message.split(" ")[0]), ["RESEND_API_KEY", "STRIPE_SECRET_KEY"]);
  });
  it("accepte une variable déclarée ou ignorée par réglage", () => {
    assert.deepEqual(envAbsentes(code, "VITE_SUPABASE_URL=\nRESEND_API_KEY=\n", ["STRIPE_SECRET_KEY"]), []);
  });
});

describe("modèles Claude", () => {
  const m = (n: string) => j("claude-", n);
  it("une seule constante : accepté ; deux fichiers : refusé", () => {
    assert.deepEqual(modelesClaude([{ fichier: "src/lib/models.ts", source: `export const M = "${m("haiku-5-5")}";` }]), []);
    const deux = [
      { fichier: "src/lib/models.ts", source: `// modeles-claude: source unique\nexport const M = "${m("haiku-5-5")}";` },
      { fichier: "src/a.ts", source: `call("${m("sonnet-5-6")}")` },
    ];
    assert.deepEqual(modelesClaude(deux).map((p) => p.fichier), ["src/a.ts"]);
  });
  it("un projet et un langage = une constante (dépôt à plusieurs logiciels)", () => {
    const groupe = (f: string) => f.split("/")[0]!;
    const fichiers = [
      { fichier: "atelier/src/ai.rs", source: `const M: &str = "${m("haiku-5-5")}";` },
      { fichier: "formateur/src/ia.rs", source: `const M: &str = "${m("opus-5-6")}";` },
      { fichier: "formateur/src/modele.ts", source: `export const M = "${m("opus-5-6")}";` },
    ];
    assert.deepEqual(modelesClaude(fichiers, groupe), []);
    assert.equal(modelesClaude([...fichiers, { fichier: "formateur/src/autre.ts", source: `"${m("opus-5-6")}"` }], groupe).length, 2);
  });
  it("modèle retiré ou déprécié : refusé même dans la constante", () => {
    assert.equal(modelesClaude([{ fichier: "a.ts", source: `"${m("3-5-sonnet-20241022")}"` }]).length, 1);
    assert.equal(modelesClaude([{ fichier: "a.ts", source: `"${m("sonnet-4-5")}"` }]).length, 1);
    assert.match(modelesClaude([{ fichier: "a.ts", source: `"${m("opus-4-5")}"` }])[0]!.message, /2027/);
    assert.deepEqual(modelesClaude([{ fichier: "a.ts", source: `"${m("opus-4-7")}"` }]), []);
  });
});

describe("projet complet", () => {
  const projet = (fichiers: Record<string, string>) => {
    const d = mkdtempSync(join(tmpdir(), "pieges-"));
    for (const [f, c] of Object.entries(fichiers)) {
      mkdirSync(dirname(join(d, f)), { recursive: true });
      writeFileSync(join(d, f), c);
    }
    execFileSync("git", ["init", "-q"], { cwd: d });
    return d;
  };

  it("ne regarde pas les fichiers ignorés par git (.env.local)", () => {
    const d = projet({ ".gitignore": ".env.local\n", ".env.local": `STRIPE_SECRET_KEY=${j("sk_", "live_", x(24))}\n`, "index.html": '<meta name="robots" content="noindex">' });
    assert.deepEqual(verifier(d), []);
  });

  it("réunit les règles, et pieges.config.json coupe une règle ou un dossier", () => {
    const d = projet({
      "package.json": '{ "dependencies": { "vite": "^8" } }',
      "index.html": "<head></head>",
      "src/a.ts": "export const u = import.meta.env.VITE_API_URL;",
      "fixtures/b.ts": `export const k = "${j("sk_", "live_", x(24))}";`,
    });
    assert.deepEqual(verifier(d).map((p) => p.regle).sort(), ["env-absente", "noindex-absent", "secret-commite"]);
    writeFileSync(join(d, "pieges.config.json"), JSON.stringify({ ignorer: ["fixtures"], desactiver: ["noindex-absent"], envIgnorees: ["VITE_API_URL"] }));
    assert.deepEqual(verifier(d), []);
  });

  it("dépôt à plusieurs projets : chaque fichier suit le .env.example le plus proche", () => {
    const d = projet({
      ".env.example": "RACINE=\n",
      "app/.env.example": "APP_KEY=\n",
      "app/src/a.ts": "process.env.APP_KEY; process.env.RACINE;",
      "outil/b.ts": "process.env.RACINE;",
      "logiciel/src/os.rs": 'std::env::var("APPDATA"); std::env::var("COMPUTERNAME");',
    });
    const p = verifier(d);
    assert.deepEqual(p.map((q) => [q.fichier, q.message.split(" ")[0]]), [["app/src/a.ts", "RACINE"]]);
    assert.match(p[0]!.message, /app\/\.env\.example/);
  });

  it("le dépôt Best-README-Template lui-même ne contient aucun piège", () => {
    assert.deepEqual(verifier(fileURLToPath(new URL("../../..", import.meta.url))), []);
  });
});
