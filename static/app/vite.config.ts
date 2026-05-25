import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative paths are required for Forge Custom UI (iframe cannot load /assets/...).
  base: "./",
  build: {
    outDir: "build",
    emptyOutDir: true
  }
});
