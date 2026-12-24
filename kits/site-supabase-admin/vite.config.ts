import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Adresses réelles (/contact, /admin/) : le site est servi depuis la racine d'un (sous-)domaine
export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss()],
  server: { port: __PORT__ },
  build: { outDir: "dist", sourcemap: false },
});
