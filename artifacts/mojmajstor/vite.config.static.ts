import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { execFileSync } from "node:child_process";
import path from "path";

const projectRoot = path.resolve(import.meta.dirname);
const seoManifestPlugin = {
  name: "generate-country-category-seo-manifest",
  apply: "build" as const,
  closeBundle() {
    const scriptPath = path.join(projectRoot, "scripts/generate-country-category-seo.mjs");
    const sourceManifest = path.join(projectRoot, "public/php/country-category-seo-manifest.json");
    const buildManifest = path.join(projectRoot, "dist-static/php/country-category-seo-manifest.json");
    execFileSync(process.execPath, [
      scriptPath,
      "--output",
      sourceManifest,
      "--output",
      buildManifest,
    ], { cwd: projectRoot, stdio: "inherit" });
  },
};

export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss(), seoManifestPlugin],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
      "@workspace/api-client-react": path.resolve(
        import.meta.dirname,
        "src/lib/static-api-client.ts"
      ),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist-static"),
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(import.meta.dirname, "index.static.html"),
    },
  },
});
