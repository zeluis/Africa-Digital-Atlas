#!/usr/bin/env node
/**
 * Africa Data Atlas & Cartographic Observatory — View & Dynamic Chunk Guardrail
 * 
 * Verifies that:
 * 1. All views in src/views/*.tsx provide both named and standard default exports
 *    to prevent React hook dispatcher corruption during dynamic lazy-loading.
 * 2. Dynamically loaded modal dialogs in src/components provide default exports.
 * 3. vite.config.ts enforces React deduping and pre-bundles core runtime dependencies
 *    without accidentally including pure data packages (e.g. world-atlas).
 */
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
let errors = 0;

function fail(msg) {
  errors++;
  console.error(`[VIEW & CHUNK GUARD ERROR] ${msg}`);
}

function pass(msg) {
  console.log(`  ✓ ${msg}`);
}

console.log('=== Africa Data Atlas View & Dynamic Chunk Guardrail ===\n');

// 1. Verify all views in src/views/*.tsx
const viewsDir = path.join(rootDir, 'src/views');
if (fs.existsSync(viewsDir)) {
  const viewFiles = fs.readdirSync(viewsDir).filter(f => f.endsWith('.tsx'));
  console.log(`1. Auditing ${viewFiles.length} view modules in src/views/...`);
  
  for (const f of viewFiles) {
    const fullPath = path.join(viewsDir, f);
    const content = fs.readFileSync(fullPath, 'utf8');
    
    const hasDefault = /export\s+default\s+\w+/.test(content);
    const hasNamed = /export\s+(const|function)\s+\w+/.test(content);
    
    if (!hasDefault) {
      fail(`View ${f} is missing "export default <Component>;".`);
    } else if (!hasNamed) {
      fail(`View ${f} is missing a named component export.`);
    } else {
      pass(`src/views/${f} has dual named + default exports.`);
    }
  }
} else {
  fail('src/views directory not found!');
}

// 2. Verify modal components dynamically imported in App.tsx
const requiredModals = [
  'src/components/NavigationDrawer.tsx',
  'src/components/Footer.tsx',
  'src/components/SearchModal.tsx',
  'src/components/MultiSourceApiHubModal.tsx',
  'src/components/OnboardingModal.tsx',
  'src/components/KeyboardShortcutsModal.tsx',
  'src/components/UniversalMonographModal.tsx',
  'src/components/CartographicColophonModal.tsx',
  'src/components/WorkingPapersModal.tsx',
  'src/components/AcademicExportModal.tsx',
  'src/components/MethodologyAuditModal.tsx',
  'src/components/afcfta/AfcftaSimulatorModal.tsx',
  'src/components/EntityBlocsBrowser.tsx'
];

console.log(`\n2. Auditing ${requiredModals.length} lazy-loaded navigation and modal components...`);
for (const rel of requiredModals) {
  const full = path.join(rootDir, rel);
  if (!fs.existsSync(full)) {
    fail(`Component ${rel} does not exist.`);
    continue;
  }
  const content = fs.readFileSync(full, 'utf8');
  if (!/export\s+default\s+\w+/.test(content)) {
    fail(`Component ${rel} is missing "export default <Component>;".`);
  } else {
    pass(`${rel} has verified default export.`);
  }
}

// 3. Verify vite.config.ts configuration
console.log(`\n3. Auditing vite.config.ts optimization and deduplication settings...`);
const viteConfigPath = path.join(rootDir, 'vite.config.ts');
if (fs.existsSync(viteConfigPath)) {
  const viteConfig = fs.readFileSync(viteConfigPath, 'utf8');
  
  if (!viteConfig.includes("dedupe: ['react', 'react-dom']")) {
    fail("vite.config.ts must specify resolve.dedupe: ['react', 'react-dom'] to prevent dual-instance React collisions.");
  } else {
    pass("vite.config.ts enforces React instance deduplication.");
  }
  
  const coreDeps = ['react', 'react-dom', 'lucide-react', 'motion', 'recharts', 'd3'];
  for (const dep of coreDeps) {
    if (!viteConfig.includes(`'${dep}'`)) {
      fail(`vite.config.ts optimizeDeps.include is missing '${dep}'.`);
    }
  }
  pass(`vite.config.ts pre-bundles essential UI & visualization dependencies (${coreDeps.join(', ')}).`);
  
  // Guard against non-JS data packages in optimizeDeps
  const optimizeDepsMatch = viteConfig.match(/optimizeDeps:\s*\{[\s\S]*?include:\s*\[([\s\S]*?)\]/);
  const optimizeDepsContent = optimizeDepsMatch ? optimizeDepsMatch[1] : '';
  if (optimizeDepsContent.includes("'world-atlas'")) {
    fail("vite.config.ts optimizeDeps.include must NOT include 'world-atlas' (pure JSON package lacks JS entry point).");
  } else {
    pass("vite.config.ts omits pure data packages from optimizeDeps.include.");
  }
} else {
  fail('vite.config.ts not found!');
}

// 4. Verify subpath deep-link route tables stay synced between public/404.html and src/utils/assetPath.ts
console.log(`\n4. Auditing SPA subpath route parity (public/404.html <-> src/utils/assetPath.ts)...`);
const notFoundPath = path.join(rootDir, 'public/404.html');
const assetPathFile = path.join(rootDir, 'src/utils/assetPath.ts');
if (fs.existsSync(notFoundPath) && fs.existsSync(assetPathFile)) {
  const notFoundSrc = fs.readFileSync(notFoundPath, 'utf8');
  const assetPathSrc = fs.readFileSync(assetPathFile, 'utf8');
  const routesObjMatch = notFoundSrc.match(/var KNOWN_ROUTES\s*=\s*\{([\s\S]*?)\};/);
  const assetSetMatch = assetPathSrc.match(/const KNOWN_APP_ROUTE_PREFIXES\s*=\s*new Set\(\[([\s\S]*?)\]\);/);
  if (!routesObjMatch || !assetSetMatch) {
    fail('Could not locate KNOWN_ROUTES or KNOWN_APP_ROUTE_PREFIXES for parity check.');
  } else {
    const extractKeys = (block) =>
      [...block.matchAll(/['"]([a-z0-9-]+)['"]|^\s*([a-z0-9_]+)\s*:/gm)]
        .map((m) => m[1] || m[2])
        .filter(Boolean)
        .sort();
    const routes404 = extractKeys(routesObjMatch[1]);
    const routesAsset = extractKeys(assetSetMatch[1]);
    if (JSON.stringify(routes404) !== JSON.stringify(routesAsset)) {
      fail(`Route table mismatch between public/404.html and src/utils/assetPath.ts.`);
    } else {
      pass(`SPA deep-link route tables match (${routes404.length} routes).`);
    }
  }
}

// 5. Verify stale-state & locale-race guards in i18n hooks
console.log(`\n5. Auditing stale-state & locale-race guards in i18n hooks...`);
const i18nGuards = [
  {
    file: 'src/i18n/contentRegistry.ts',
    checks: ['getContentNamespaceMergedSync', 'hasContentNamespaceCached'],
    desc: 'merged sync getter and exact-lang cache check',
  },
  {
    file: 'src/i18n/LanguageContext.tsx',
    checks: ['namespaceCacheKey(ns, lang)', 'state.key === cacheId', 'getContentNamespaceMergedSync(ns, lang)'],
    desc: 'keyed useLocaleNamespace state (no stale-language flash)',
  },
  {
    file: 'src/i18n/contentLoader.ts',
    checks: ['state.key === key', 'getContentNamespaceMergedSync(ns, lang)'],
    desc: 'keyed useContentNamespaceDict state (no stale-language flash)',
  },
  {
    file: 'src/i18n/offlineSummariesLoader.ts',
    checks: ['pack?.lang === lang'],
    desc: 'lang-matched useOfflineLanguageSummary return',
  },
];
for (const g of i18nGuards) {
  const full = path.join(rootDir, g.file);
  if (!fs.existsSync(full)) {
    fail(`Missing i18n module ${g.file}.`);
    continue;
  }
  const src = fs.readFileSync(full, 'utf8');
  const missing = g.checks.filter((needle) => !src.includes(needle));
  if (missing.length) {
    fail(`${g.file} missing stale-state guard(s): ${missing.join(', ')}`);
  } else {
    pass(`${g.file} enforces ${g.desc}.`);
  }
}

// 6. Verify async useEffect hydration hooks guard state updates against unmount/stale races
console.log(`\n6. Auditing async hydration useEffect cancellation guards...`);
function walkTsx(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '__tests__' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkTsx(full));
    else if (entry.name.endsWith('.tsx')) out.push(full);
  }
  return out;
}
function extractBalancedBlock(text, openBraceIdx) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = openBraceIdx; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inLineComment) { if (ch === '\n') inLineComment = false; continue; }
    if (inBlockComment) { if (ch === '*' && next === '/') { inBlockComment = false; i++; } continue; }
    if (inSingle) { if (ch === '\\') { i++; continue; } if (ch === "'") inSingle = false; continue; }
    if (inDouble) { if (ch === '\\') { i++; continue; } if (ch === '"') inDouble = false; continue; }
    if (inTemplate) { if (ch === '\\') { i++; continue; } if (ch === '`') inTemplate = false; continue; }
    if (ch === '/' && next === '/') { inLineComment = true; i++; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; i++; continue; }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === '`') { inTemplate = true; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return text.slice(openBraceIdx, i + 1);
    }
  }
  return text.slice(openBraceIdx, openBraceIdx + 1200);
}
const uiFiles = [...walkTsx(path.join(rootDir, 'src/views')), ...walkTsx(path.join(rootDir, 'src/components'))];
let unguardedEffects = 0;
const useEffectRe = /useEffect\(\s*\(\)\s*=>\s*\{/g;
for (const full of uiFiles) {
  const rel = path.relative(rootDir, full);
  const src = fs.readFileSync(full, 'utf8');
  let m;
  useEffectRe.lastIndex = 0;
  while ((m = useEffectRe.exec(src)) !== null) {
    const openBraceIdx = m.index + m[0].length - 1;
    const body = extractBalancedBlock(src, openBraceIdx);
    const hasAsyncPromise = /\b(?:fetch\(|verifyDoiWithCrossref\(|getEthnicDossier\(|\.then\()|\bawait\s+/.test(body);
    const hasStateSetter = /\bset[A-Z]\w*\(/.test(body);
    const hasGuard = /\b(?:cancelled|canceled|isMounted|mounted|aborted|controller|AbortController|signal|active)\b/.test(body);
    if (hasAsyncPromise && hasStateSetter && !hasGuard) {
      const lineNo = src.slice(0, m.index).split('\n').length;
      unguardedEffects++;
      fail(`Unguarded async useEffect in ${rel}:${lineNo} (add cancelled/isMounted/AbortController guard).`);
    }
  }
}
if (unguardedEffects === 0) {
  pass(`Audited ${uiFiles.length} UI modules: 0 unguarded async hydration effects found.`);
}

// 7. Verify GitHub Actions workflows & static hosting invariants
console.log(`\n7. Auditing GitHub Actions workflows & static hosting invariants...`);
for (const rel of ['public/.nojekyll', 'public/404.html']) {
  if (!fs.existsSync(path.join(rootDir, rel))) {
    fail(`Missing required static hosting file ${rel}.`);
  }
}
const wfDir = path.join(rootDir, '.github/workflows');
if (fs.existsSync(wfDir)) {
  const wfFiles = fs.readdirSync(wfDir).filter((f) => /\.(ya?ml)$/.test(f)).sort();
  if (wfFiles.length === 0) {
    fail('No GitHub Actions workflow files found in .github/workflows/.');
  }
  for (const wf of wfFiles) {
    const full = path.join(wfDir, wf);
    const src = fs.readFileSync(full, 'utf8');
    const rel = `.github/workflows/${wf}`;
    for (const key of ['permissions:', 'concurrency:', 'timeout-minutes:']) {
      if (!src.includes(key)) fail(`${rel} missing required key "${key}".`);
    }
    const scriptRefs = [...src.matchAll(/\bnode\s+(scripts\/[a-zA-Z0-9._/-]+\.mjs)\b/g)].map((m) => m[1]);
    for (const sRef of scriptRefs) {
      if (!fs.existsSync(path.join(rootDir, sRef))) {
        fail(`${rel} references missing script "${sRef}".`);
      }
    }
    if (wf === 'deploy.yml') {
      for (const gate of [
        'npm run lint',
        'scripts/i18n-audit.mjs',
        'npm run test:unit',
        'scripts/offline-audit.mjs --check',
        'scripts/perf-budget.mjs',
        'scripts/feature-inventory.mjs --check',
      ]) {
        if (!src.includes(gate)) fail(`${rel} missing required CI gate "${gate}".`);
      }
    }
    pass(`${rel} validated (${scriptRefs.length} script ref(s)).`);
  }
} else {
  fail('.github/workflows directory not found.');
}

console.log('\n=== Guardrail Audit Result ===');
if (errors > 0) {
  console.error(`FAILED: ${errors} violation(s) detected.`);
  process.exit(1);
} else {
  console.log('PASSED: All view exports, lazy modules, stale-state guards, hydration checks, bundler configs, and CI pipelines verified with zero errors.');
  process.exit(0);
}
