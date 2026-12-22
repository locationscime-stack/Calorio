import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages : sous-chemin /Calorio/. Render (VITE_BASE=/) : racine.
export default defineConfig({
  base: process.env.VITE_BASE || "/Calorio/",
  plugins: [react(), tailwindcss()],
});
