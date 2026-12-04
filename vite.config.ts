import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function normalizeViteBase(raw?: string): string {
  if (!raw || raw.trim() === '.' || raw.trim() === './') return './';
  const trimmed = raw.trim();
  if (trimmed === '/') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export default defineConfig(({ command }) => {
  if (command === 'build') {
    process.env.NODE_ENV = 'production';
  }
  const resolvedBase = normalizeViteBase(process.env.BASE_URL || process.env.VITE_BASE_PATH);
  return {
    base: resolvedBase,
    plugins: [
      {
        name: 'finalize-404-base',
        closeBundle() {
          const notFoundPath = path.resolve(__dirname, 'dist/404.html');
          if (fs.existsSync(notFoundPath)) {
            const raw = fs.readFileSync(notFoundPath, 'utf8');
            if (raw.includes('__AFRIATA_BASE__')) {
              fs.writeFileSync(notFoundPath, raw.replace(/__AFRIATA_BASE__/g, resolvedBase));
            }
          }
        },
      },
      react(),
      tailwindcss(),
      {
        name: 'optimize-tailwind-css-output',
        enforce: 'post',
        generateBundle(_options, bundle) {
          for (const [fileName, asset] of Object.entries(bundle)) {
            if (!fileName.endsWith('.css') || asset.type !== 'asset' || typeof asset.source !== 'string') continue;
            const skipString = (src: string, idx: number): number => {
              const quote = src[idx];
              idx++;
              while (idx < src.length) {
                if (src[idx] === '\\') {
                  idx += 2;
                  continue;
                }
                if (src[idx] === quote) return idx + 1;
                idx++;
              }
              return idx;
            };
            const skipComment = (src: string, idx: number): number => {
              const end = src.indexOf('*/', idx + 2);
              return end === -1 ? src.length : end + 2;
            };
            const scanBalancedBlock = (src: string, openBracePos: number): number => {
              let depth = 0;
              let i = openBracePos;
              while (i < src.length) {
                const ch = src[i];
                if (ch === '"' || ch === "'") {
                  i = skipString(src, i);
                  continue;
                }
                if (ch === '/' && src[i + 1] === '*') {
                  i = skipComment(src, i);
                  continue;
                }
                if (ch === '{') depth++;
                else if (ch === '}') {
                  depth--;
                  if (depth === 0) return i + 1;
                }
                i++;
              }
              return i;
            };
            const findCharOutsideStringsAndComments = (src: string, start: number, target: string): number => {
              let i = start;
              while (i < src.length) {
                const ch = src[i];
                if (ch === '"' || ch === "'") {
                  i = skipString(src, i);
                  continue;
                }
                if (ch === '/' && src[i + 1] === '*') {
                  i = skipComment(src, i);
                  continue;
                }
                if (ch === target) return i;
                i++;
              }
              return -1;
            };

            let css = asset.source;
            const marker = '@supports (color:color-mix(in lab,red,red))';
            let pos = 0;
            let stripped = '';
            let last = 0;
            while ((pos = css.indexOf(marker, last)) !== -1) {
              const openIdx = findCharOutsideStringsAndComments(css, pos, '{');
              if (openIdx === -1) break;
              const endIdx = scanBalancedBlock(css, openIdx);
              stripped += css.slice(last, pos);
              last = endIdx;
            }
            stripped += css.slice(last);

            const dedupBlock = (inner: string): string => {
              let p = 0;
              const byBody = new Map<string, string[]>();
              const atBlocks: string[] = [];
              const addRule = (sel: string, body: string) => {
                let list = byBody.get(body);
                if (!list) {
                  list = [];
                  byBody.set(body, list);
                }
                if (!list.includes(sel)) list.push(sel);
              };
              while (p < inner.length) {
                const bStart = findCharOutsideStringsAndComments(inner, p, '{');
                if (bStart === -1) {
                  atBlocks.push(inner.slice(p));
                  break;
                }
                const sel = inner.slice(p, bStart).trim();
                const bEnd = scanBalancedBlock(inner, bStart);
                const body = inner.slice(bStart + 1, bEnd - 1);
                if (sel.startsWith('@media')) {
                  atBlocks.push(`${sel}{${dedupBlock(body)}}`);
                } else if (!sel.startsWith('@') && findCharOutsideStringsAndComments(body, 0, '{') === -1 && !sel.includes('::')) {
                  const shouldSplit =
                    body.includes(';') &&
                    (body.includes('--tw-gradient-') ||
                      body.includes('box-shadow:var(--tw-inset-shadow)') ||
                      body.includes('filter:var(--tw-blur,)') ||
                      body.includes('backdrop-filter:var(--tw-backdrop-blur,)'));
                  if (shouldSplit) {
                    for (const part of body.split(';')) {
                      if (part.trim()) addRule(sel, part.trim());
                    }
                  } else {
                    addRule(sel, body);
                  }
                } else {
                  atBlocks.push(inner.slice(p, bEnd));
                }
                p = bEnd;
              }
              let out = '';
              for (const [body, sels] of byBody.entries()) {
                out += `${sels.join(',')}{${body}}`;
              }
              return out + atBlocks.join('');
            };

            const uStart = stripped.indexOf('@layer utilities{');
            if (uStart !== -1) {
              const uOpen = uStart + '@layer utilities'.length;
              const uEnd = scanBalancedBlock(stripped, uOpen);
              const uInner = stripped.slice(uOpen + 1, uEnd - 1);
              stripped = stripped.slice(0, uStart) + '@layer utilities{' + dedupBlock(uInner) + '}' + stripped.slice(uEnd);
            }
            asset.source = stripped;
          }
        },
      },
      VitePWA({
        injectRegister: null,
        registerType: 'prompt',
        includeAssets: [
          'favicon.svg',
          'favicon-32x32.png',
          'apple-touch-icon.png',
          'icon.svg',
          'icon-192.png',
          'icon-512.png',
          'icon-maskable-192.png',
          'icon-maskable-512.png',
        ],
        manifest: {
          id: './',
          name: 'Afriata: Africa Data Atlas',
          short_name: 'Afriata',
          description: 'Curated Pan-African data platform featuring 54 sovereign nations, Atlantic Slave Trade research database, ethnic tree cartography, 8 thematic pillars, and literature syntheses.',
          theme_color: '#4e5e51',
          background_color: '#18181b',
          display: 'standalone',
          orientation: 'any',
          start_url: './',
          scope: './',
          categories: ['education', 'reference', 'productivity', 'utilities'],
          icons: [
            {
              src: 'favicon-32x32.png',
              sizes: '32x32',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-maskable-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: 'icon-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: 'icon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any',
            },
          ],
          shortcuts: [
            {
              name: 'Interactive Cartography',
              short_name: 'Map',
              description: 'Pan-African Vector Map and Choropleth Visualizer',
              url: './#map',
              icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Explore Countries',
              short_name: 'Dossiers',
              description: 'Comprehensive Country Profiles and Indicators',
              url: './#explore',
              icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Comparative Analytics',
              short_name: 'Analytics',
              description: 'Multi-Dimensional Correlation Scatter and Trends',
              url: './#analytics',
              icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
        },
        workbox: {
          globPatterns: [
            'index.html',
            'manifest.webmanifest',
            'favicon.svg',
            'icon.svg',
            'africa-final.svg',
            'audio/tongues/*.mp3',
            'audio/tongues/manifest.json',
            'assets/**/*.{js,css,woff2,json}',
          ],
          globIgnores: [
            '**/afriata-ethnic-tree.svg',
            '**/audio/tongues/extended/**',
            '**/castas/**',
            '**/cartography/**',
            '**/archives/**',
            '**/assets/images/**',
            '**/docs/**',
            '**/noto-sans-arabic-*.woff2',
            '**/noto-sans-ethiopic-*.woff2',
            '**/records-with-descriptions-*.json',
            '**/unescoPhotoRegistry-*.json',
            '**/unescoHeritageSites-*.json',
            '**/africaSvgMap-*.json',
            '**/countrySilhouettes-*.json',
            '**/unRegionalSilhouettes-*.json',
            '**/preColonialKingdomsDetailed-*.json',
            '**/atlanticNaturalEarthPaths-*.json',
            '**/wikipediaPreCache-*.json',
            '**/africaFinalAdmin1Paths-*.json',
            '**/offlineSummaries-*.json',
          ],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [
            /^\/(?:[^/]+\/)*docs(?:\/|$)/,
            /^\/(?:[^/]+\/)*api(?:\/|$)/,
          ],
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.origin === self.location.origin && /\.woff2$/i.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'locale-fonts-cache',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: ({ url }) => url.origin === self.location.origin && /\/assets\/[^/]+\.json$/i.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'deferred-atlas-data-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 60,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: ({ url }) => url.origin === self.location.origin && /\.(?:png|jpe?g|webp|avif|gif|svg|mp3|opus|wav)$/i.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'local-media',
                expiration: {
                  maxEntries: 250,
                  maxAgeSeconds: 60 * 60 * 24 * 60,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/thumb\.wikimedia\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'wikimedia-thumbs',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'unsplash-images-cache',
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/en\.wikipedia\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'wikipedia-rest-cache',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/flagcdn\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'flagcdn-flags-cache',
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 60, // 60 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/upload\.wikimedia\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'wikimedia-media-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/si\.regeneratedidentities\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'archival-iconography-cache',
                expiration: {
                  maxEntries: 200,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/whc\.unesco\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'unesco-heritage-cache',
                expiration: {
                  maxEntries: 250,
                  maxAgeSeconds: 60 * 60 * 24 * 60, // 60 days
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/api\.worldbank\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'worldbank-api-cache',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/data\.worldbank\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'worldbank-data-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/api\.slavevoyages\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'slavevoyages-api-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/www\.wikidata\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'wikidata-api-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/www\.imf\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'imf-data-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/au\.int\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'au-portal-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/data\.un\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'un-data-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/commons\.wikimedia\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'wikimedia-commons-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/api\.crossref\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'crossref-api-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/api\.open-meteo\.com\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'open-meteo-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 6,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/ghoapi\.azureedge\.net\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'who-gho-api-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/api\.uis\.unesco\.org\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'unesco-uis-api-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        html2canvas: path.resolve(__dirname, 'src/utils/emptyModuleStub.ts'),
        canvg: path.resolve(__dirname, 'src/utils/emptyModuleStub.ts'),
        dompurify: path.resolve(__dirname, 'src/utils/emptyModuleStub.ts'),
      },
      dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'motion',
        'motion/react',
        'recharts',
        'd3',
        'topojson-client',
        'jspdf',
        'html-to-image',
        '@floating-ui/dom',
        'minisearch',
        'fflate',
        'valibot',
      ],
    },
    build: {
      cssTarget: ['chrome115', 'safari16.4', 'firefox115'],
      modulePreload: {
        resolveDependencies: (_filename, deps) => deps.filter((d) => !/\/(?:data-|vendor-(?:export|pdf|canvas|zip))/.test(d)),
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('recharts') || id.includes('/d3-') || id.includes('/d3/')) {
                return 'vendor-charts';
              }
              if (id.includes('lucide-react') || id.includes('motion')) {
                return 'vendor-ui';
              }
              if (id.includes('topojson-client') || id.includes('world-atlas')) {
                return 'vendor-geo';
              }
              if (id.includes('jspdf')) {
                return 'vendor-pdf';
              }
              if (id.includes('html-to-image')) {
                return 'vendor-canvas';
              }
              if (id.includes('fflate')) {
                return 'vendor-zip';
              }
              if (id.includes('minisearch') || id.includes('valibot')) {
                return 'vendor-search';
              }
              if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
                return 'vendor-framework';
              }
            }
            if (
              id.includes('src/data/atlas-raw-data') ||
              id.includes('src/data/atlas-observations-seed') ||
              id.includes('src/data/expandedIndicators')
            ) {
              return 'data-atlas-raw';
            }
            if (id.includes('src/data/slaveVoyages')) {
              return 'data-slave-voyages';
            }
            if (id.includes('src/data/slaveTradeIllustrations')) {
              return 'data-slave-trade-illustrations';
            }
            if (id.includes('src/data/molecularLegacies')) {
              return 'data-molecular-legacies';
            }
            if (id.includes('src/data/reportsData')) {
              return 'data-research-reports';
            }
            if (id.includes('src/data/africanDevelopment') || id.includes('src/data/countryHistoricalDevelopment')) {
              return 'data-african-development';
            }
            if (id.includes('src/data/ethnicTree') || id.includes('src/data/authenticEthnicTreeSvg') || id.includes('src/data/afriataMasterTreeData')) {
              return 'data-ethnic-tree';
            }
            if (id.includes('src/i18n/locales/') && !id.endsWith('/en.ts') && !id.endsWith('\\en.ts')) {
              return 'i18n-' + path.basename(id, '.ts');
            }
          },
        },
      },
      chunkSizeWarningLimit: 1200,
    },
    server: {
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
