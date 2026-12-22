import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Défaut : racine "/" (Render, local). GitHub Pages : VITE_BASE=/Calorio/ (voir deploy.yml).
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react(), tailwindcss()],
});
