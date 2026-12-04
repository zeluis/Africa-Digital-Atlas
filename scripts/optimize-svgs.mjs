#!/usr/bin/env node
/**
 * Metadata-preserving SVG optimizer & Admin-1 geometry sidecar generator.
 * - Preserves all IDs, groups, classes, <style> hex fills, and data-* attributes.
 * - Verifies 1:1 structural/color parity before writing.
 * - Emits src/data/africaFinalAdmin1Paths.json so #map avoids main-thread DOMParser XML parsing.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { optimize } from 'svgo';

const ROOT = process.cwd();
const AFRICA_SVG_PATH = path.join(ROOT, 'public/africa-final.svg');
const TREE_SVG_PATH = path.join(ROOT, 'public/afriata-ethnic-tree.svg');
const ADMIN1_JSON_PATH = path.join(ROOT, 'src/data/africaFinalAdmin1Paths.json');

function extractAttr(tag, attr) {
  const match = tag.match(new RegExp(`\\b${attr}="([^"]*)"`, 'i'));
  return match ? match[1] : '';
}

function extractAdmin1Features(svgText) {
  const paths = svgText.match(/<path\b[^>]*data-level="admin1"[^>]*>/gi) || [];
  return paths.map((tag) => ({
    id: extractAttr(tag, 'id'),
    iso3: extractAttr(tag, 'data-iso3').toUpperCase().trim(),
    seq: extractAttr(tag, 'data-admin1-seq'),
    name: extractAttr(tag, 'data-label'),
    d: extractAttr(tag, 'd'),
  }));
}

function extractHexPalette(svgText) {
  const styleMatch = svgText.match(/<style>([\s\S]*?)<\/style>/i);
  const styleBody = styleMatch ? styleMatch[1] : '';
  return Array.from(new Set(styleBody.match(/#[0-9a-fA-F]{3,8}\b/g) || [])).map((c) => c.toLowerCase()).sort();
}

function optimizeSvgSafely(filePath, { floatPrecision, multipass }) {
  const src = fs.readFileSync(filePath, 'utf8');
  const res = optimize(src, {
    path: filePath,
    multipass,
    floatPrecision,
    plugins: [
      {
        name: 'preset-default',
        params: {
          overrides: {
            cleanupIds: false,
            collapseGroups: false,
            mergePaths: false,
            convertShapeToPath: false,
            removeHiddenElems: false,
            removeUselessDefs: false,
            inlineStyles: false,
            convertPathData: { floatPrecision, transformPrecision: 4 },
          },
        },
      },
    ],
  });
  return { src, out: res.data };
}

console.log('1. Optimizing public/africa-final.svg (floatPrecision=0, preserving metadata & palette)...');
const africaRes = optimizeSvgSafely(AFRICA_SVG_PATH, { floatPrecision: 0, multipass: true });
const preAdmin1 = extractAdmin1Features(africaRes.src);
const postAdmin1 = extractAdmin1Features(africaRes.out);

if (preAdmin1.length !== postAdmin1.length || preAdmin1.length < 1000) {
  throw new Error(`Admin-1 path count mismatch (${preAdmin1.length} -> ${postAdmin1.length})`);
}

for (let i = 0; i < preAdmin1.length; i++) {
  const a = preAdmin1[i];
  const b = postAdmin1[i];
  if (a.id !== b.id || a.iso3 !== b.iso3 || a.seq !== b.seq || a.name !== b.name || !b.d) {
    throw new Error(`Metadata parity mismatch at Admin-1 index ${i}: ${a.id} vs ${b.id}`);
  }
}

const prePalette = extractHexPalette(africaRes.src);
const postPalette = extractHexPalette(africaRes.out);
if (JSON.stringify(prePalette) !== JSON.stringify(postPalette)) {
  throw new Error('CSS <style> hex color palette changed during SVGO pass');
}

fs.writeFileSync(AFRICA_SVG_PATH, africaRes.out, 'utf8');

const admin1ByCountry = {};
for (const item of postAdmin1) {
  if (!item.iso3 || !item.d) continue;
  if (!admin1ByCountry[item.iso3]) {
    admin1ByCountry[item.iso3] = [];
  }
  admin1ByCountry[item.iso3].push({
    id: item.id,
    name: item.name,
    seq: item.seq,
    d: item.d,
  });
}
fs.writeFileSync(ADMIN1_JSON_PATH, JSON.stringify(admin1ByCountry), 'utf8');

const africaRawBefore = Math.round(africaRes.src.length / 1024);
const africaRawAfter = Math.round(africaRes.out.length / 1024);
const africaGzBefore = Math.round(zlib.gzipSync(africaRes.src).length / 1024);
const africaGzAfter = Math.round(zlib.gzipSync(africaRes.out).length / 1024);
const jsonRawKB = Math.round(fs.statSync(ADMIN1_JSON_PATH).size / 1024);
const jsonGzKB = Math.round(zlib.gzipSync(fs.readFileSync(ADMIN1_JSON_PATH)).length / 1024);

console.log(`  ✓ public/africa-final.svg: ${africaRawBefore} KB -> ${africaRawAfter} KB raw | ${africaGzBefore} KB -> ${africaGzAfter} KB gz (${postAdmin1.length} Admin-1 paths verified)`);
console.log(`  ✓ src/data/africaFinalAdmin1Paths.json: ${jsonRawKB} KB raw | ${jsonGzKB} KB gz`);

console.log('2. Optimizing public/afriata-ethnic-tree.svg (floatPrecision=1)...');
const treeRes = optimizeSvgSafely(TREE_SVG_PATH, { floatPrecision: 1, multipass: false });
const preTreeIds = [...treeRes.src.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const postTreeIds = [...treeRes.out.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
if (JSON.stringify(preTreeIds) !== JSON.stringify(postTreeIds)) {
  throw new Error('Ethnic tree SVG ID parity check failed');
}
fs.writeFileSync(TREE_SVG_PATH, treeRes.out, 'utf8');
console.log(`  ✓ public/afriata-ethnic-tree.svg: ${Math.round(treeRes.src.length / 1024)} KB -> ${Math.round(treeRes.out.length / 1024)} KB raw | ${Math.round(zlib.gzipSync(treeRes.src).length / 1024)} KB -> ${Math.round(zlib.gzipSync(treeRes.out).length / 1024)} KB gz`);
