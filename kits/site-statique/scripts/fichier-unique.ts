// Construit dist/<nom-du-paquet>.html : JS, CSS et icône intégrés, s'ouvre d'un double-clic sans serveur
// (dist/index.html seul reste blanc en file:// car les modules JS ne s'y chargent pas). Lancer après `vite build`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const name = (JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { name: string }).name;
let html = readFileSync(join(dist, "index.html"), "utf8");

html = html.replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/, (_, f: string) => {
  const js = readFileSync(join(dist, f), "utf8").replace(/<\/script/gi, "<\\/script");
  return `<script type="module">${js}</script>`;
});
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/, (_, f: string) => `<style>${readFileSync(join(dist, f), "utf8")}</style>`);
const icon = `data:image/svg+xml;base64,${readFileSync(join(dist, "icon.svg")).toString("base64")}`;
html = html.replaceAll("./icon.svg", icon);

if (/src="\.\/assets|href="\.\/assets/.test(html)) throw new Error("un fichier de dist/assets n'a pas été intégré (import() dynamique ?)");
writeFileSync(join(dist, `${name}.html`), html);
console.log(`dist/${name}.html : ${(html.length / 1024).toFixed(0)} Ko`);
