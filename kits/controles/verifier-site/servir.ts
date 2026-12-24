// Serveur statique minimal pour vérifier dist/ tel qu'il sera en ligne : une adresse absente répond 404.
// (vite preview renvoie l'accueil partout et fausse la vérification d'un site pré-rendu : leçon de Kizuna-Sekai.)
// Node 22.18 ou plus, aucune dépendance.   node e2e/servir.ts [dossier=dist] [port=4173]
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

/** Fichier servi pour un chemin d'URL : le fichier, ou index.html du dossier, ou page.html ; sinon null. */
export function fichierPour(racine: string, chemin: string): string | null {
  const propre = normalize(decodeURIComponent(chemin.split("?")[0]!.split("#")[0]!)).replace(/^([/\\])+/, "");
  const base = resolve(racine, propre);
  if (!base.startsWith(resolve(racine))) return null;
  for (const c of [base, join(base, "index.html"), `${base}.html`]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
}

export function servir(racine: string, port: number) {
  return createServer((req, res) => {
    const f = fichierPour(racine, req.url ?? "/");
    if (!f) {
      const p404 = join(racine, "404.html");
      res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
      res.end(existsSync(p404) ? readFileSync(p404) : "404");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(f).toLowerCase()] ?? "application/octet-stream" });
    res.end(readFileSync(f));
  }).listen(port, "127.0.0.1", () => console.log(`dist servi sur http://127.0.0.1:${port}`));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  servir(resolve(process.argv[2] ?? "dist"), Number(process.argv[3] ?? 4173));
}
