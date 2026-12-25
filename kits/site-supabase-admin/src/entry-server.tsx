// Rendu côté serveur, utilisé seulement par scripts/prerendu.ts au moment du build.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import { ROUTES, type RouteSite } from "./routes";

export { ROUTES };

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export function render(route: RouteSite): { html: string; head: string } {
  const html = route.prerendu
    ? renderToString(
        <StrictMode>
          <App chemin={route.chemin} />
        </StrictMode>,
      )
    : "";
  const head = `<title>${echapper(route.titre)}</title>\n    <meta name="description" content="${echapper(route.description)}" />`;
  return { html, head };
}
