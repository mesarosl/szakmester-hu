import path from 'path';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import { communityPreviewBridge } from "../../scripts/home-community/preview-bridge.mjs";
import { publicLaunchPreviewBridge } from "../../scripts/public-launch/preview-bridge.mjs";
import { countryPreviewAssets } from "../../scripts/src/country-preview-assets.mjs";

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    'PORT environment variable is required but was not provided.',
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    'BASE_PATH environment variable is required but was not provided.',
  );
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const countryFeedRoute = `^${escapeRegExp(basePath)}php/(?:markets/(?:at|de)/listings|at-map-activity)\\.php(?:\\?.*)?$`;
const countryFeedRouteMatcher = new RegExp(countryFeedRoute);
const stripArtifactBase = (requestPath: string) =>
  requestPath.replace(new RegExp(`^${escapeRegExp(basePath)}`), '/');

const privateFileGuard: Plugin = {
  name: 'dev-private-file-guard',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const requestUrl = request.url ?? '/';
      if (countryFeedRouteMatcher.test(requestUrl)) {
        if (request.method === 'GET') return next();
        response.writeHead(405, {
          Allow: 'GET',
          'Cache-Control': 'no-store',
          'Content-Type': 'application/json; charset=utf-8',
        });
        response.end(JSON.stringify({ error: 'Method Not Allowed' }));
        return;
      }

      let decodedPath = requestUrl.split('?', 1)[0] ?? '/';
      try {
        while (/%[0-9a-f]{2}/i.test(decodedPath)) {
          const nextPath = decodeURIComponent(decodedPath);
          if (nextPath === decodedPath) break;
          decodedPath = nextPath;
        }
      } catch {
        response.writeHead(400, {
          'Cache-Control': 'no-store',
          'Content-Type': 'text/plain; charset=utf-8',
        });
        response.end('Bad Request');
        return;
      }

      const normalizedPath = path.posix.normalize(
        decodedPath.replace(/\\/g, '/'),
      );
      if (
        /(?:^|\/)(?:[^/]*\.php|admin-data-[^/]*|\.htaccess)(?:\/|$)/i.test(
          normalizedPath,
        )
      ) {
        response.writeHead(404, {
          'Cache-Control': 'no-store',
          'Content-Type': 'text/plain; charset=utf-8',
        });
        response.end('Not Found');
        return;
      }

      next();
    });
  },
};

export default defineConfig({
  base: basePath,
  plugins: [
    {
      name: 'fachmeister-public-worker-catalog-module',
      enforce: 'pre',
      resolveId(source) {
        return source === '../../public/data/worker-professions.json'
          ? '\0fachmeister-worker-professions' : null;
      },
      load(id) {
        if (id !== '\0fachmeister-worker-professions') return null;
        const records = JSON.parse(readFileSync(
          path.resolve(import.meta.dirname, 'public/data/worker-professions.json'), 'utf8'));
        return `export default ${JSON.stringify(records)};`;
      },
    },
    countryPreviewAssets(),
    publicLaunchPreviewBridge(),
    communityPreviewBridge(),
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== 'production' ? [privateFileGuard] : []),
    ...(process.env.NODE_ENV !== 'production' &&
    process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, '..'),
            }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(
        import.meta.dirname,
        '..',
        '..',
        'attached_assets',
      ),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      strict: true,
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/*.php',
        '**/admin-data-*',
        '**/admin-data-*/**',
        '**/.htaccess',
      ],
    },
    ...(process.env.NODE_ENV !== 'production'
      ? {
          proxy: {
            [countryFeedRoute]: {
              target: 'https://www.fachmeister.eu',
              changeOrigin: true,
              secure: true,
              rewrite: stripArtifactBase,
              bypass: (request, response) => {
                if (request.method === 'GET') return;
                response?.writeHead(405, {
                  Allow: 'GET',
                  'Cache-Control': 'no-store',
                  'Content-Type': 'application/json; charset=utf-8',
                });
                response?.end(JSON.stringify({ error: 'Method Not Allowed' }));
                return request.url ?? '/';
              },
              configure: (proxy) => {
                proxy.on('proxyReq', (proxyRequest) => {
                  const allowedHeaders = new Set(['host', 'accept']);
                  for (const header of proxyRequest.getHeaderNames()) {
                    if (!allowedHeaders.has(header.toLowerCase())) {
                      proxyRequest.removeHeader(header);
                    }
                  }
                });
              },
            },
          },
        }
      : {}),
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
