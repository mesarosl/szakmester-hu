import { defineConfig } from "vite";
import { sosPreviewBridge } from "../../scripts/sos/preview.mjs";
import { publicLaunchPreviewBridge } from "../../scripts/public-launch/preview-bridge.mjs";
import { communityPreviewBridge } from "../../scripts/home-community/preview-bridge.mjs";
import { workerQuizPreviewBridge } from "../../scripts/src/job-seeker-tests/preview-bridge.mjs";
import { nativePhpSourceGuard } from "../../scripts/public-launch/native-preview.mjs";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}
const previewPrefix = basePath === "/" ? "" : basePath.replace(/\/$/, "");

export default defineConfig({
  base: basePath,
  plugins: [
    sosPreviewBridge({livePublicMarketplace:true}),
    publicLaunchPreviewBridge(),
    workerQuizPreviewBridge(),
    communityPreviewBridge(),
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
    nativePhpSourceGuard(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    // The Loopia-admin catalogue is authoritative; do not preview an older local JSON snapshot.
    proxy: {
      [`${previewPrefix}/api/banners.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
        bypass: (request) => {
          if (request.method !== "GET" && request.method !== "HEAD") return false;
        },
      },
      [`${previewPrefix}/php/ibox-feedback.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
        configure: (proxy) => {
          proxy.on("proxyReq", (request) => {
            request.setHeader("origin", "https://www.szakmester.hu");
          });
        },
      },
      [`${previewPrefix}/php/ibox-weather.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/ibox-knowledge.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/ibox-chat.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
        configure: (proxy) => {
          proxy.on("proxyReq", (request) => {
            request.setHeader("origin", "https://www.szakmester.hu");
          });
        },
      },
      [`${previewPrefix}/php/platform-heart.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/api/content.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/articles.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/category-pages.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/hu-employment-search.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/hu-job-board.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/hu-job-media.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/public-catalog-summary.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/public-stats.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/data/stats.json`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/ad-slider.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/ad-surface.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/pricing.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/map-activity.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/hu-master-inquiry.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
        configure: (proxy) => {
          proxy.on("proxyReq", (request) => {
            request.setHeader("origin", "https://www.szakmester.hu");
          });
        },
      },
      [`${previewPrefix}/php/public-workers.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/hu-public-masters.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/daily-tips.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/master-ads.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/images/banners/`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/images/news/`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/news.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/api/banners.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/data/categories.json`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/data/site-settings.json`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/country-vote.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
      [`${previewPrefix}/php/subcategories.php`]: {
        target: "https://www.szakmester.hu",
        changeOrigin: true,
        rewrite: (url) => url.slice(previewPrefix.length),
      },
    },
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
