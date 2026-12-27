import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import { extractInlineScriptHashesFromHtml, buildAtlasCsp } from './src/server/cspPolicy';

interface ApiRegistryFile {
  corsDirectConnectorIds: string[];
  connectSrcAllowlist: string[];
  runtimeCachingRules: Array<{
    host: string;
    cacheName: string;
    handler: 'StaleWhileRevalidate' | 'CacheFirst' | 'NetworkFirst';
    maxEntries: number;
    maxAgeSeconds: number;
    statuses: number[];
  }>;
}

const apiRegistry: ApiRegistryFile = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'src/data/apiRegistry.json'), 'utf8')
);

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
      {
        name: 'preload-primary-woff2',
        transformIndexHtml: {
          order: 'post' as const,
          handler(html: string, ctx) {
            const bundle = ctx?.bundle;
            if (!bundle) return html;
            const primaryFontFile = Object.keys(bundle).find((fileName) =>
              /^assets\/plus-jakarta-sans-latin-wght-normal-[^/]+\.woff2$/i.test(fileName)
            );
            if (!primaryFontFile) return html;
            const href = `${resolvedBase}${primaryFontFile}`;
            const preloadTag = `    <link rel="preload" as="font" type="font/woff2" href="${href}" crossorigin="anonymous" />`;
            if (html.includes(href)) return html;
            return html.replace(/(<meta\s+name="viewport"[^>]*>)/i, `$1\n${preloadTag}`);
          },
        },
      },
      ...(process.env.VITE_STATIC_ONLY === 'true'
        ? [
            {
              name: 'inject-static-csp-meta',
              transformIndexHtml: {
                order: 'post' as const,
                handler(html: string) {
                  const hashes = extractInlineScriptHashesFromHtml(html);
                  const csp = buildAtlasCsp({
                    connectSrcAllowlist: apiRegistry.connectSrcAllowlist,
                    scriptSrcTokens: ["'self'", ...hashes],
                    isProd: true,
                  });
                  const metaTag = `    <meta http-equiv="Content-Security-Policy" content="${csp}" />`;
                  return html.replace(/<head>/i, (headTag) => `${headTag}\n${metaTag}`);
                },
              },
            },
          ]
        : []),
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
            // Fold constant Tailwind spacing expressions: calc(var(--spacing[, fallback]) * N) -> (N * 0.25)rem
            css = css.replace(/calc\(var\(--spacing(?:\s*,\s*[^)]+)?\)\s*\*\s*(-?\d+(?:\.\d+)?)\)/g, (_m, n) => {
              const rem = parseFloat(n) * 0.25;
              return rem === 0 ? '0' : `${rem}rem`;
            });
            const supportsColorMixRe = /@supports\s*\(\s*color:\s*color-mix\(in lab,\s*red,\s*red\)\s*\)\s*\{/g;
            let stripped = '';
            let last = 0;
            let match: RegExpExecArray | null;
            while ((match = supportsColorMixRe.exec(css)) !== null) {
              if (match.index < last) continue;
              const openIdx = match.index + match[0].length - 1;
              const endIdx = scanBalancedBlock(css, openIdx);
              stripped += css.slice(last, match.index);
              last = endIdx;
              supportsColorMixRe.lastIndex = endIdx;
            }
            stripped += css.slice(last);

            const dedupBlock = (inner: string): string => {
              let p = 0;
              const byBody = new Map<string, string[]>();
              const atMediaMap = new Map<string, string[]>();
              const miscBlocks: string[] = [];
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
                  const tail = inner.slice(p);
                  if (tail.trim()) miscBlocks.push(tail);
                  break;
                }
                const sel = inner.slice(p, bStart).trim();
                const bEnd = scanBalancedBlock(inner, bStart);
                const body = inner.slice(bStart + 1, bEnd - 1);
                if (sel.startsWith('@media') || sel.startsWith('@supports')) {
                  let bodies = atMediaMap.get(sel);
                  if (!bodies) {
                    bodies = [];
                    atMediaMap.set(sel, bodies);
                  }
                  bodies.push(body);
                } else if (!sel.startsWith('@') && findCharOutsideStringsAndComments(body, 0, '{') === -1 && !sel.includes('::')) {
                  const shouldSplit =
                    body.includes(';') &&
                    (body.includes('--tw-gradient-') ||
                      body.includes('box-shadow:var(--tw-inset-shadow)') ||
                      body.includes('filter:var(--tw-blur,)') ||
                      body.includes('backdrop-filter:var(--tw-backdrop-blur,)') ||
                      body.includes('transition-timing-function:var(--tw-ease,') ||
                      body.includes('translate:var(--tw-translate-x)') ||
                      body.includes('scale:var(--tw-scale-x)'));
                  if (shouldSplit) {
                    for (const part of body.split(';')) {
                      if (part.trim()) addRule(sel, part.trim());
                    }
                  } else {
                    addRule(sel, body);
                  }
                } else {
                  miscBlocks.push(inner.slice(p, bEnd));
                }
                p = bEnd;
              }
              let out = '';
              for (const [body, sels] of byBody.entries()) {
                out += `${sels.join(',')}{${body}}`;
              }
              for (const [mq, bodies] of atMediaMap.entries()) {
                out += `${mq}{${dedupBlock(bodies.join(''))}}`;
              }
              return out + miscBlocks.join('');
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
      {
        name: 'dedupe-third-party-licenses',
        enforce: 'post',
        generateBundle(_options, bundle) {
          const uniqueNotices = new Set<string>();
          const licenseRe = /\/\*\*[^/]*?@license[\s\S]*?\*\//g;
          for (const [fileName, asset] of Object.entries(bundle)) {
            if (!fileName.endsWith('.js') || asset.type !== 'chunk') continue;
            if (!asset.code.includes('@license')) continue;
            const cleaned = asset.code.replace(licenseRe, (match) => {
              uniqueNotices.add(match.trim());
              return '';
            });
            asset.code = cleaned;
          }
          if (uniqueNotices.size > 0) {
            this.emitFile({
              type: 'asset',
              fileName: 'THIRD-PARTY-LICENSES.txt',
              source: Array.from(uniqueNotices).join('\n\n') + '\n',
            });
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
            'assets/**/*.{js,css,woff2}',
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
            '**/noto-serif-*-latin-ext-*.woff2',
            '**/noto-serif-latin-ext-*.woff2',
            '**/assets/**/*.json',
          ],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [
            /^\/(?:[^/]+\/)*docs(?:\/|$)/,
            /^\/(?:[^/]+\/)*api(?:\/|$)/,
            /^\/(?:[^/]+\/)*assets\//,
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
              urlPattern: ({ url }) => url.origin === self.location.origin && /\/assets\/[^/]+\.(?:json|md)$/i.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'deferred-atlas-data-cache',
                expiration: {
                  maxEntries: 240,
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
            ...apiRegistry.runtimeCachingRules.map((rule) => ({
              urlPattern: new RegExp(`^https://${rule.host.replace(/\./g, '\\.')}/.*`, 'i'),
              handler: rule.handler,
              options: {
                cacheName: rule.cacheName,
                expiration: {
                  maxEntries: rule.maxEntries,
                  maxAgeSeconds: rule.maxAgeSeconds,
                },
                cacheableResponse: {
                  statuses: rule.statuses,
                },
              },
            })),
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
        'jspdf',
        'html-to-image',
        '@floating-ui/dom',
        'minisearch',
        'fflate',
        'valibot',
      ],
    },
    build: {
      target: 'es2022',
      assetsInlineLimit: (filePath) => {
        const norm = filePath.replace(/\\/g, '/');
        return (
          norm.includes('/i18n/papers/') ||
          norm.endsWith('/data/molecularDivergenceNodes.json') ||
          norm.endsWith('/data/historicalEntityPronunciations.json') ||
          norm.endsWith('/data/seasonalHydroMetrics.json') ||
          norm.endsWith('/data/entityBlocsDetails.json')
        )
          ? false
          : undefined;
      },
      cssMinify: 'lightningcss',
      cssTarget: ['chrome115', 'safari16.4', 'firefox115'],
      modulePreload: {
        resolveDependencies: (_filename, deps) => deps.filter((d) => !/\/(?:data-|vendor-(?:export|pdf|canvas|zip))/.test(d)),
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('preload-helper') ||
              id.includes('src/utils/lazyDataLoader') ||
              id.includes('src/utils/apiClient') ||
              id.includes('src/utils/assetPath') ||
              id.includes('src/utils/storageCache') ||
              id.includes('src/data/platformMetadata')
            ) {
              return 'vendor-ui';
            }
            if (id.includes('node_modules')) {
              if (id.includes('recharts') || id.includes('/d3-') || id.includes('/d3/')) {
                return 'vendor-charts';
              }
              if (id.includes('lucide-react') || id.includes('motion')) {
                return 'vendor-ui';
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
              id.includes('src/data/atlas-store') ||
              id.includes('src/data/atlas-raw-data') ||
              id.includes('src/data/atlas-observations-seed')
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
            if (
              id.includes('src/data/akpThematicOverlays') ||
              id.includes('src/data/akpConflictSecurity') ||
              id.includes('src/data/akpSocialInfrastructure') ||
              id.includes('src/data/akpTelecomCables') ||
              id.includes('src/data/akpCulturalReserves') ||
              id.includes('src/components/thematic/thematicOverlayTypes')
            ) {
              return 'data-akp-overlays';
            }
            if (
              id.includes('src/data/regionalSpecializedAtlas') ||
              id.includes('src/data/sahelCorridorStations') ||
              id.includes('src/data/wikipediaRegionalAtlas') ||
              id.includes('src/data/wikipediaBlocAtlas') ||
              id.includes('src/data/afcftaSimulatorData')
            ) {
              return 'data-regional-atlas';
            }
            if (
              id.includes('src/data/archivalCartographyData') ||
              id.includes('src/data/historicalToponymsData') ||
              id.includes('src/data/preColonialKingdomsDetailed') ||
              id.includes('src/data/historicalEntityPronunciations') ||
              id.includes('src/data/countryLandmarkImages') ||
              id.includes('src/data/countryPillarImages') ||
              id.includes('src/components/cartography/nauticalPortsData')
            ) {
              return 'data-cartography-stores';
            }
            if (
              id.includes('src/data/motherTonguesAudioData') ||
              id.includes('src/components/languages/languagesCatalog') ||
              id.includes('src/data/africanLinguisticTypology') ||
              id.includes('src/data/staticAfricanAudioClips') ||
              id.includes('src/data/castasArchive') ||
              id.includes('src/data/ethnicToCountryMap')
            ) {
              return 'data-culture-stores';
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
