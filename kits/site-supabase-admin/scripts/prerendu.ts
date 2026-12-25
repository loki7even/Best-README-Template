// Pré-rendu : écrit dist/<page>/index.html pour chaque route, avec son HTML, son titre et sa description.
// Les moteurs, les aperçus de liens et les visiteurs sans JavaScript voient le contenu. Lancé par `npm run build`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { RouteSite } from "../src/routes.ts";

type Serveur = { ROUTES: RouteSite[]; render: (r: RouteSite) => { html: string; head: string } };

const racine = process.cwd();
const { ROUTES, render } = (await import(pathToFileURL(join(racine, "dist-ssr", "entry-server.js")).href)) as Serveur;
const modele = readFileSync(join(racine, "dist", "index.html"), "utf8");
if (!modele.includes("<!--app-html-->") || !modele.includes("<!--app-head-->")) throw new Error("index.html doit contenir <!--app-head--> et <!--app-html-->");

for (const route of ROUTES) {
  const { html, head } = render(route);
  let page = modele.replace("<!--app-head-->", head).replace("<!--app-html-->", html);
  // Coquille rendue dans le navigateur : un message pour qui n'a pas JavaScript (hors de #root, que React remplit)
  if (!route.prerendu) page = page.replace("</body>", `  <noscript><p style="padding:1rem">Cette page demande JavaScript : activez-le dans votre navigateur pour l'utiliser.</p></noscript>\n  </body>`);
  const dossier = join(racine, "dist", ...route.chemin.split("/").filter(Boolean));
  mkdirSync(dossier, { recursive: true });
  writeFileSync(join(dossier, "index.html"), page);
  console.log(`pré-rendu ${route.chemin}${route.prerendu ? "" : " (coquille, rendu dans le navigateur)"}`);
}
// Page 404 servie par le .htaccess
const { head } = render({ chemin: "/404/", titre: "Page introuvable", description: "Cette page n'existe pas.", prerendu: true });
writeFileSync(join(racine, "dist", "404.html"), modele.replace("<!--app-head-->", head).replace("<!--app-html-->", ""));
rmSync(join(racine, "dist-ssr"), { recursive: true, force: true });
