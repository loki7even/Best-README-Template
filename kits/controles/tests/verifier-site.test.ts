// Tests des parties sans navigateur de verifier-site (routes, serveur statique). La suite Playwright elle-même
// s'essaie sur un projet généré : voir kits/controles/README.md.
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import { cheminsDuSitemap, doublons, nomCapture, routes } from "../verifier-site/routes.ts";
import { fichierPour, servir } from "../verifier-site/servir.ts";

const projet = () => mkdtempSync(join(tmpdir(), "site-"));

describe("routes", () => {
  it("lit le sitemap et garde l'ancre", () => {
    const xml = "<urlset><url><loc>https://a.fr/</loc></url><url><loc> https://a.fr/contact </loc></url><url><loc>https://a.fr/#/jeu</loc></url></urlset>";
    assert.deepEqual(cheminsDuSitemap(xml), ["/", "/contact", "/#/jeu"]);
  });
  it("sans réglage : sitemap de dist/, sinon l'accueil ; tout est privé", () => {
    const d = projet();
    assert.deepEqual(routes(d, {}), [{ chemin: "/", publique: false, document: true }]);
    mkdirSync(join(d, "dist"));
    writeFileSync(join(d, "dist/sitemap.xml"), "<loc>https://a.fr/</loc><loc>https://a.fr/tarifs</loc>");
    assert.deepEqual(routes(d, { publiques: ["/tarifs"] }).map((r) => [r.chemin, r.publique]), [["/", false], ["/tarifs", true]]);
  });
  it("une route par ancre n'est pas un document distinct", () => {
    assert.equal(routes(projet(), { routes: ["/#/a-propos"] })[0]!.document, false);
  });
  it("noms de captures et doublons", () => {
    assert.equal(nomCapture("/"), "accueil");
    assert.equal(nomCapture("/#/a-propos"), "a-propos");
    assert.equal(nomCapture("/blog/mon-article/"), "blog-mon-article");
    assert.deepEqual(doublons([{ chemin: "/", valeur: "A" }, { chemin: "/b", valeur: "A" }, { chemin: "/c", valeur: "C" }]), [["A", ["/", "/b"]]]);
  });
});

describe("serveur statique (pas de repli SPA)", () => {
  const d = projet();
  writeFileSync(join(d, "index.html"), "accueil");
  mkdirSync(join(d, "contact"));
  writeFileSync(join(d, "contact/index.html"), "contact");
  writeFileSync(join(d, "tarifs.html"), "tarifs");
  const serveur = servir(d, 0);
  after(() => serveur.close());
  const url = (c: string) => `http://127.0.0.1:${(serveur.address() as AddressInfo).port}${c}`;

  it("trouve fichier, dossier/index.html et page.html ; refuse de sortir du dossier", () => {
    assert.ok(fichierPour(d, "/contact/")?.endsWith("index.html"));
    assert.ok(fichierPour(d, "/tarifs")?.endsWith("tarifs.html"));
    assert.equal(fichierPour(d, "/../etc/passwd"), null);
  });
  it("répond 200 aux pages, 404 aux absentes", async () => {
    await new Promise((r) => (serveur.listening ? r(null) : serveur.once("listening", r)));
    assert.equal((await fetch(url("/contact"))).status, 200);
    assert.equal(await (await fetch(url("/tarifs?x=1"))).text(), "tarifs");
    assert.equal((await fetch(url("/inexistante"))).status, 404);
  });
});
