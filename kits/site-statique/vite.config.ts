import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base relative : le site marche dans n'importe quel dossier (sous-domaine, sous-dossier, fichier unique)
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  server: { port: __PORT__ },
  build: { outDir: "dist", sourcemap: false },
});
