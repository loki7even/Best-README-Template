// Vérifie chaque route du site comme le ferait une relecture SEO et accessibilité de base, sans IA.
// Source : Best-README-Template/kits/controles/verifier-site. Chaque échec dit la cause et le correctif.
import { expect, test, type Page } from "@playwright/test";
import { doublons, lireReglagesSite, nomCapture, routes } from "./routes.ts";

const reglages = lireReglagesSite(process.cwd());
const ROUTES = routes(process.cwd(), reglages);
const consoleIgnoree = (reglages.consoleIgnoree ?? []).map((r) => new RegExp(r));

/** Contenu d'une balise meta, sans attendre (getAttribute attendrait 30 s une balise absente). */
async function meta(page: Page, selecteur: string): Promise<string | null> {
  return page.evaluate((s) => document.querySelector(s)?.getAttribute("content") ?? null, selecteur);
}

async function robots(page: Page, entete: string | undefined): Promise<string> {
  return `${(await meta(page, 'meta[name="robots"]')) ?? ""} ${entete ?? ""}`.toLowerCase();
}

for (const route of ROUTES) {
  test.describe(`route ${route.chemin}`, () => {
    test("répond, se lit et respecte la visibilité", async ({ page, request }) => {
      const erreurs: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error" && !consoleIgnoree.some((r) => r.test(m.text()))) erreurs.push(m.text());
      });
      page.on("pageerror", (e) => erreurs.push(e.message));

      const reponse = await page.goto(route.chemin, { waitUntil: "networkidle" });
      expect(reponse?.status(), `${route.chemin} doit répondre 200. Correctif : vérifier que la page est construite dans dist/ (ou la route Next.js), et le .htaccess.`).toBe(200);

      const h1 = await page.locator("h1").count();
      expect(h1, `${route.chemin} doit avoir exactement un h1 (trouvé ${h1}). Correctif : un seul titre principal par page, les autres en h2.`).toBe(1);

      const titre = (await page.title()).trim();
      expect(titre.length, `${route.chemin} n'a pas de <title>. Correctif : un titre propre à la page (métadonnées Next.js ou <title>).`).toBeGreaterThan(0);

      const vus = await robots(page, reponse?.headers()["x-robots-tag"]);
      if (route.publique) {
        expect(vus, `${route.chemin} est déclarée publique mais porte noindex. Correctif : retirer noindex de cette page seulement.`).not.toContain("noindex");
        const description = await meta(page, 'meta[name="description"]');
        expect(description?.trim(), `${route.chemin} (publique) n'a pas de meta description. Correctif : une description de 120 à 160 caractères propre à la page.`).toBeTruthy();
        await expect(page.locator('link[rel="canonical"]'), `${route.chemin} (publique) n'a pas d'URL canonique. Correctif : <link rel="canonical" href="https://…"> (alternates.canonical en Next.js).`).toHaveCount(1);
        await expect(page.locator('meta[property="og:image"]'), `${route.chemin} (publique) n'a pas d'og:image. Correctif : une image 1200 x 630 dans les métadonnées Open Graph.`).toHaveCount(1);
      } else {
        expect(vus, `${route.chemin} est privée (pas dans "publiques" de verifier-site.json) mais n'est pas noindex. Correctif : <meta name="robots" content="noindex, nofollow"> ou robots: { index: false } ; si Lounes a demandé de la publier, l'ajouter à "publiques".`).toContain("noindex");
      }

      // Liens internes : chaque cible doit répondre (les ancres d'une appli à routes par ancre sont exclues)
      const origine = new URL(page.url()).origin;
      const liens = await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      const internes = [...new Set(liens.filter((h) => h.startsWith(origine)).map((h) => h.split("#")[0]!))];
      for (const lien of internes) {
        const r = await request.get(lien);
        expect.soft(r.status(), `Lien cassé sur ${route.chemin} : ${lien} répond ${r.status()}. Correctif : corriger le href ou créer la page.`).toBeLessThan(400);
      }

      expect(erreurs, `Erreurs dans la console sur ${route.chemin}. Correctif : les corriger, ou les tolérer dans "consoleIgnoree" de verifier-site.json avec une raison.`).toEqual([]);

      for (const largeur of [412, 1366]) {
        await page.setViewportSize({ width: largeur, height: largeur === 412 ? 915 : 768 });
        const capture = `${nomCapture(route.chemin)}-${largeur}.png`;
        if (process.env.VERIFIER_SITE_VISUEL) {
          await expect(page).toHaveScreenshot(capture, { fullPage: true, maxDiffPixelRatio: 0.01 });
        } else {
          await page.screenshot({ path: test.info().outputPath(capture), fullPage: true });
        }
        const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        expect.soft(deborde, `${route.chemin} défile de côté à ${largeur} px. Correctif : trouver l'élément trop large (souvent un halo décoratif) ; overflow-x: clip sur html, body.`).toBe(false);
      }
    });

    if (route.document && reglages.sansJavaScript !== false) {
      test("contenu visible sans JavaScript", async ({ browser }) => {
        const contexte = await browser.newContext({ javaScriptEnabled: false });
        const page = await contexte.newPage();
        await page.goto(route.chemin);
        const texte = (await page.locator("body").innerText()).trim();
        await contexte.close();
        expect(texte.length, `${route.chemin} est vide sans JavaScript : moteurs de recherche et aperçus de liens ne voient rien. Correctif : pré-rendre la page (Next.js, ou script de pré-rendu du kit site-supabase-admin) ; pour une appli à routes par ancre, "sansJavaScript": false.`).toBeGreaterThan(50);
      });
    }
  });
}

test("titres et descriptions uniques entre les pages", async ({ page }) => {
  const docs = ROUTES.filter((r) => r.document);
  test.skip(docs.length < 2, "une seule page à comparer");
  const titres: { chemin: string; valeur: string }[] = [];
  const descriptions: { chemin: string; valeur: string }[] = [];
  for (const r of docs) {
    await page.goto(r.chemin);
    titres.push({ chemin: r.chemin, valeur: (await page.title()).trim() });
    const d = await meta(page, 'meta[name="description"]');
    if (d) descriptions.push({ chemin: r.chemin, valeur: d.trim() });
  }
  expect(doublons(titres), "Pages au même titre. Correctif : un titre propre à chaque page.").toEqual([]);
  expect(doublons(descriptions), "Pages à la même description. Correctif : une description propre à chaque page.").toEqual([]);
});
