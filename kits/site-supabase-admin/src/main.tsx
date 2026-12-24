import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const racine = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App chemin={window.location.pathname} />
  </StrictMode>
);
// Page pré-rendue : React reprend le HTML existant ; sinon (dev, /admin/) il le crée
if (racine.firstElementChild) hydrateRoot(racine, app);
else createRoot(racine).render(app);
