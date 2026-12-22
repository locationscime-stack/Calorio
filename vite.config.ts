import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Base racine unique : le site est servi par Render.
export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss()],
});
