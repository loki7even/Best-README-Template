// Le contrôle des pièges attrape bien les erreurs déjà vues, et laisse passer le code du kit
import { describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import { cssHorsCouche, fondHtmlEtBody, iconeDuKit, noindexAbsent, selecteurInstable, verifier } from "../scripts/verifier-pieges.ts";

describe("CSS hors couche (Tehei, Loudevia Games)", () => {
  it("refuse une règle de balise ou de classe hors @layer", () => {
    const css = `@import "tailwindcss";\n\nh1, h2, h3 { font-family: serif; }\n.glass { background: rgb(0 0 0 / 0.3); }`;
    const p = cssHorsCouche("a.css", css);
    expect(p.map((x) => x.ligne)).toEqual([3, 4]);
  });

  it("accepte @theme, @layer, @utility, @keyframes et une exception commentée", () => {
    const css = `@import "tailwindcss";\n@theme { --color-a: red; }\n@layer base { h1 { color: red; } }\n@utility glass { backdrop-filter: blur(8px); }\n@keyframes pop { from { opacity: 0 } }\n/* hors-couche: bibliothèque tierce */\n.leaflet-pane { z-index: 1; }`;
    expect(cssHorsCouche("a.css", css)).toEqual([]);
  });

  it("refuse un @media hors couche", () => {
    expect(cssHorsCouche("a.css", "@media (min-width: 40rem) { .x { color: red } }")).toHaveLength(1);
  });
});

describe("fond sur html et body (Loudevia Games)", () => {
  it("refuse le fond déclaré sur les deux", () => {
    expect(fondHtmlEtBody("a.css", "@layer base { html, body { background: #000; } }")).toHaveLength(1);
    expect(fondHtmlEtBody("a.css", "html { background: #000 } body { background-color: #111 }")).toHaveLength(1);
  });

  it("accepte le fond sur html seul", () => {
    expect(fondHtmlEtBody("a.css", "@layer base { html { background: #000 } body { color: white } }")).toEqual([]);
  });
});

describe("sélecteur de store instable (Loudevia Games)", () => {
  it("refuse un tableau ou un objet créé dans le sélecteur", () => {
    expect(selecteurInstable("a.tsx", "const n = useStore((s) => s.players.map((p) => p.name));")).toHaveLength(1);
    expect(selecteurInstable("a.tsx", "const v = useStore((s) => ({ a: s.a, b: s.b }));")).toHaveLength(1);
    expect(selecteurInstable("a.tsx", "const v = useStore((s) => [...s.wins]);")).toHaveLength(1);
  });

  it("ignore un exemple écrit en commentaire", () => {
    expect(selecteurInstable("a.ts", "// useStore((s) => s.items.map(...)) boucle\n/* useStore((s) => ({})) */")).toEqual([]);
  });

  it("accepte la lecture d'une valeur stockée", () => {
    expect(selecteurInstable("a.tsx", "const p = useStore((s) => s.players);\nconst n = p.map((x) => x.name);")).toEqual([]);
  });
});

describe("privé par défaut et icône propre", () => {
  it("exige noindex sauf mise en public demandée", () => {
    expect(noindexAbsent("index.html", "<head></head>")).toHaveLength(1);
    expect(noindexAbsent("index.html", '<meta name="robots" content="noindex, nofollow" />')).toEqual([]);
    expect(noindexAbsent("index.html", "<!-- public-demande: 24/12/2026 -->")).toEqual([]);
  });

  it("refuse l'icône du kit", () => {
    expect(iconeDuKit("icon.svg", '<svg data-kit-modele="1"></svg>')).toHaveLength(1);
    expect(iconeDuKit("icon.svg", "<svg></svg>")).toEqual([]);
  });
});

describe("le projet lui-même", () => {
  it("ne contient aucun piège connu", () => {
    expect(verifier(fileURLToPath(new URL("..", import.meta.url)))).toEqual([]);
  });
});
