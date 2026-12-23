#!/usr/bin/env node
/**
 * Afriata i18n Integrity & Epistemic Rules Audit
 * Validates:
 *   1. Exact key parity across all 15 UI locales (src/i18n/locales/*.json)
 *   2. Zero duplicate keys, zero empty values, matching {placeholder} tokens
 *   3. research/rules.json errors & warnings scanned over all JSON locale packs
 *   4. Valid JSON & zero banned terms across src/i18n/content/<ns>/*.json overlays
 */
import fs from 'node:fs';
import path from 'node:path';

const LOCALES_DIR = path.resolve('src/i18n/locales');
const CONTENT_DIR = path.resolve('src/i18n/content');
const RULES_PATH = path.resolve('research/rules.json');

const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));
const errorTerms = (rules.errors || []).map((r) => r.match.toLowerCase());
const warnTerms = (rules.warnings || []).map((r) => r.match.toLowerCase());

function findDuplicateJsonKeys(raw) {
  const keys = [...raw.matchAll(/^\s*"([^"]+)"\s*:/gm)].map((m) => m[1]);
  const seen = new Set();
  const dupes = [];
  for (const k of keys) {
    if (seen.has(k)) dupes.push(k);
    seen.add(k);
  }
  return dupes;
}

function extractPlaceholders(str) {
  return [...String(str).matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort().join(',');
}

function scanRules(label, dict, errors, warnings) {
  for (const [k, v] of Object.entries(dict)) {
    const low = String(v).toLowerCase();
    for (const term of errorTerms) {
      if (low.includes(term)) errors.push(`${label} [${k}] banned error term: "${term}"`);
    }
    for (const term of warnTerms) {
      if (low.includes(term)) warnings.push(`${label} [${k}] warning term: "${term}"`);
    }
  }
}

const errors = [];
const warnings = [];

// 1. Audit 15 UI locale JSON packs
const enPath = path.join(LOCALES_DIR, 'en.json');
if (!fs.existsSync(enPath)) {
  console.error('ERROR: missing src/i18n/locales/en.json');
  process.exit(1);
}
const enRaw = fs.readFileSync(enPath, 'utf8');
const enDupes = findDuplicateJsonKeys(enRaw);
if (enDupes.length) errors.push(`locales/en.json duplicate keys: ${enDupes.join(', ')}`);
const enDict = JSON.parse(enRaw);
const enKeys = Object.keys(enDict);
const enSet = new Set(enKeys);
scanRules('locales/en.json', enDict, errors, warnings);

const localeFiles = fs.readdirSync(LOCALES_DIR).filter((f) => f.endsWith('.json')).sort();
if (localeFiles.length !== 15) {
  errors.push(`Expected 15 UI locale JSON files, found ${localeFiles.length}`);
}

for (const file of localeFiles) {
  if (file === 'en.json') continue;
  const raw = fs.readFileSync(path.join(LOCALES_DIR, file), 'utf8');
  const dupes = findDuplicateJsonKeys(raw);
  if (dupes.length) errors.push(`locales/${file} duplicate keys: ${dupes.join(', ')}`);
  const dict = JSON.parse(raw);
  const keys = Object.keys(dict);
  const missing = enKeys.filter((k) => !(k in dict));
  const extra = keys.filter((k) => !enSet.has(k));
  const empty = keys.filter((k) => typeof dict[k] !== 'string' || dict[k].trim().length === 0);
  if (missing.length) errors.push(`locales/${file} missing ${missing.length} key(s): ${missing.slice(0, 5).join(', ')}`);
  if (extra.length) errors.push(`locales/${file} extra ${extra.length} key(s): ${extra.slice(0, 5).join(', ')}`);
  if (empty.length) errors.push(`locales/${file} empty ${empty.length} value(s): ${empty.slice(0, 5).join(', ')}`);
  for (const k of enKeys) {
    if (k in dict) {
      const ep = extractPlaceholders(enDict[k]);
      const lp = extractPlaceholders(dict[k]);
      if (ep !== lp) {
        errors.push(`locales/${file} [${k}] placeholder mismatch: en={${ep}} vs ${file}={${lp}}`);
      }
    }
  }
  scanRules(`locales/${file}`, dict, errors, warnings);
}

// 2. Audit optional content namespace overlay packs (indicators, reports, editorial)
let nsSummary = [];
if (fs.existsSync(CONTENT_DIR)) {
  const namespaces = fs.readdirSync(CONTENT_DIR).filter((d) => fs.statSync(path.join(CONTENT_DIR, d)).isDirectory()).sort();
  for (const ns of namespaces) {
    const nsDir = path.join(CONTENT_DIR, ns);
    const nsEnPath = path.join(nsDir, 'en.json');
    if (!fs.existsSync(nsEnPath)) {
      errors.push(`content/${ns}: missing en.json`);
      continue;
    }
    const nsEnRaw = fs.readFileSync(nsEnPath, 'utf8');
    const nsEnDupes = findDuplicateJsonKeys(nsEnRaw);
    if (nsEnDupes.length) errors.push(`content/${ns}/en.json duplicate keys: ${nsEnDupes.join(', ')}`);
    const nsEnDict = JSON.parse(nsEnRaw);
    const nsEnKeys = Object.keys(nsEnDict);
    const nsEnSet = new Set(nsEnKeys);
    scanRules(`content/${ns}/en.json`, nsEnDict, errors, warnings);

    const files = fs.readdirSync(nsDir).filter((f) => f.endsWith('.json')).sort();
    for (const file of files) {
      if (file === 'en.json') continue;
      const raw = fs.readFileSync(path.join(nsDir, file), 'utf8');
      const dupes = findDuplicateJsonKeys(raw);
      if (dupes.length) errors.push(`content/${ns}/${file} duplicate keys: ${dupes.join(', ')}`);
      const dict = JSON.parse(raw);
      const keys = Object.keys(dict);
      const missing = nsEnKeys.filter((k) => !(k in dict));
      const extra = keys.filter((k) => !nsEnSet.has(k));
      const empty = keys.filter((k) => typeof dict[k] !== 'string' || dict[k].trim().length === 0);
      if (missing.length) errors.push(`content/${ns}/${file} missing ${missing.length} key(s): ${missing.slice(0, 5).join(', ')}`);
      if (extra.length) errors.push(`content/${ns}/${file} extra keys: ${extra.slice(0, 5).join(', ')}`);
      if (empty.length) errors.push(`content/${ns}/${file} empty values: ${empty.slice(0, 5).join(', ')}`);
      for (const k of nsEnKeys) {
        if (k in dict) {
          const ep = extractPlaceholders(nsEnDict[k]);
          const lp = extractPlaceholders(dict[k]);
          if (ep !== lp) {
            errors.push(`content/${ns}/${file} [${k}] placeholder mismatch: en={${ep}} vs ${file}={${lp}}`);
          }
        }
      }
      scanRules(`content/${ns}/${file}`, dict, errors, warnings);
    }
    nsSummary.push(`${ns}:${nsEnKeys.length}k/${files.length}loc`);
  }
}

// 3. Audit per-paper lazy translation bundles (src/i18n/papers/<paperId>/*.json)
const PAPERS_DIR = path.resolve('src/i18n/papers');
let paperSummary = [];
if (fs.existsSync(PAPERS_DIR)) {
  const paperIds = fs.readdirSync(PAPERS_DIR).filter((d) => fs.statSync(path.join(PAPERS_DIR, d)).isDirectory()).sort();
  for (const paperId of paperIds) {
    const pDir = path.join(PAPERS_DIR, paperId);
    const pEnPath = path.join(pDir, 'en.json');
    if (!fs.existsSync(pEnPath)) {
      errors.push(`papers/${paperId}: missing en.json`);
      continue;
    }
    const pEn = JSON.parse(fs.readFileSync(pEnPath, 'utf8'));
    const pEnTitleKeys = Object.keys(pEn.sectionTitles || {});
    const pEnSet = new Set(pEnTitleKeys);
    scanRules(`papers/${paperId}/en.json`, pEn.sectionTitles || {}, errors, warnings);

    const files = fs.readdirSync(pDir).filter((f) => f.endsWith('.json')).sort();
    for (const file of files) {
      if (file === 'en.json') continue;
      const doc = JSON.parse(fs.readFileSync(path.join(pDir, file), 'utf8'));
      const titles = doc.sectionTitles || {};
      const keys = Object.keys(titles);
      const missing = pEnTitleKeys.filter((k) => !(k in titles));
      const extra = keys.filter((k) => !pEnSet.has(k));
      const empty = keys.filter((k) => typeof titles[k] !== 'string' || titles[k].trim().length === 0);
      if (missing.length) errors.push(`papers/${paperId}/${file} missing ${missing.length} sectionTitle key(s): ${missing.slice(0, 5).join(', ')}`);
      if (extra.length) errors.push(`papers/${paperId}/${file} extra sectionTitle keys: ${extra.slice(0, 5).join(', ')}`);
      if (empty.length) errors.push(`papers/${paperId}/${file} empty sectionTitle values: ${empty.slice(0, 5).join(', ')}`);
      scanRules(`papers/${paperId}/${file}`, { ...titles, ...(doc.bodyLanguageNotice ? { bodyLanguageNotice: doc.bodyLanguageNotice } : {}) }, errors, warnings);
      if (doc.sections && typeof doc.sections === 'object') {
        const secKeys = Object.keys(doc.sections);
        const missingSec = pEnTitleKeys.filter((k) => !(k in doc.sections));
        const extraSec = secKeys.filter((k) => !pEnSet.has(k));
        if (missingSec.length) errors.push(`papers/${paperId}/${file} sections missing ${missingSec.length} key(s): ${missingSec.slice(0, 5).join(', ')}`);
        if (extraSec.length) errors.push(`papers/${paperId}/${file} extra sections keys: ${extraSec.slice(0, 5).join(', ')}`);
        const flatSecText = {};
        for (const [sid, sobj] of Object.entries(doc.sections)) {
          if (!sobj || typeof sobj.t !== 'string' || !sobj.t.trim()) errors.push(`papers/${paperId}/${file} sections[${sid}].t empty`);
          if (!sobj || typeof sobj.c !== 'string' || !sobj.c.trim()) errors.push(`papers/${paperId}/${file} sections[${sid}].c empty`);
          if (sobj?.t) flatSecText[`${sid}.t`] = sobj.t;
          if (sobj?.c) flatSecText[`${sid}.c`] = sobj.c;
          if (sobj?.k) flatSecText[`${sid}.k`] = sobj.k;
        }
        scanRules(`papers/${paperId}/${file}`, flatSecText, errors, warnings);
      }
    }
    paperSummary.push(`${paperId}:${pEnTitleKeys.length}sec/${files.length}loc`);
  }
}

console.log(`=== Afriata i18n Audit ===`);
console.log(`UI locales: ${localeFiles.length} files, ${enKeys.length} keys`);
if (nsSummary.length) console.log(`Content overlays: ${nsSummary.join(', ')}`);
if (paperSummary.length) console.log(`Paper bundles: ${paperSummary.join(', ')}`);
console.log(`Result: ${errors.length} error(s), ${warnings.length} warning(s)`);
if (warnings.length) {
  for (const w of warnings.slice(0, 20)) console.warn(`  WARN  ${w}`);
  if (warnings.length > 20) console.warn(`  ... and ${warnings.length - 20} more warning(s)`);
}
if (errors.length) {
  for (const e of errors.slice(0, 25)) console.error(`  ERR   ${e}`);
  process.exit(1);
}
