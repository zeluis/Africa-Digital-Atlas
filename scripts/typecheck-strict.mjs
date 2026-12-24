#!/usr/bin/env node
/**
 * Afriata Strict TypeScript Check (with scoped noUnusedLocals / noUnusedParameters)
 *
 * Runs a single `tsc --noEmit --noUnusedLocals --noUnusedParameters` pass and
 * fails on any TypeScript error, allowing only unused-symbol diagnostics
 * (TS6133, TS6192, TS6196) inside SHA-256-locked datasets, intentional barrel
 * re-exports, and test fixtures. All real type errors everywhere still fail.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const ALLOWLIST_UNUSED_PREFIXES = [
  'src/data/slaveVoyagesData.ts',
  'src/services/slaveVoyagesApi.ts',
];

const UNUSED_CODES = new Set(['TS6133', 'TS6192', 'TS6196']);
const DIAG_LINE_RE = /^(.+?)\(\d+,\d+\): error (TS\d+): /;

const tscBin = path.resolve(
  'node_modules/.bin',
  process.platform === 'win32' ? 'tsc.cmd' : 'tsc'
);

const res = spawnSync(
  tscBin,
  ['--noEmit', '--noUnusedLocals', '--noUnusedParameters', '--pretty', 'false'],
  { encoding: 'utf8', shell: process.platform === 'win32' }
);

if (res.error) {
  console.error(`[typecheck-strict] Failed to execute tsc: ${res.error.message}`);
  process.exit(1);
}

const combined = `${res.stdout || ''}\n${res.stderr || ''}`.trim();
if (!combined) {
  process.exit(res.status ?? 0);
}

const lines = combined.split(/\r?\n/);
const blocking = [];
let allowlistedCount = 0;

for (const line of lines) {
  const m = line.match(DIAG_LINE_RE);
  if (!m) {
    if (line.trim()) blocking.push(line);
    continue;
  }
  const rel = m[1].replace(/\\/g, '/').replace(/^\.\//, '');
  const code = m[2];
  const isAllowlisted =
    UNUSED_CODES.has(code) &&
    ALLOWLIST_UNUSED_PREFIXES.some((prefix) =>
      prefix.endsWith('/') ? rel.startsWith(prefix) : rel === prefix
    );
  if (isAllowlisted) {
    allowlistedCount++;
  } else {
    blocking.push(line);
  }
}

if (blocking.length > 0) {
  console.error(blocking.join('\n'));
  console.error(
    `\n[typecheck-strict] FAILED: ${blocking.length} blocking diagnostic(s) (${allowlistedCount} allowlisted unused symbol(s) ignored).`
  );
  process.exit(1);
}

console.log(
  `[typecheck-strict] PASSED: 0 blocking errors, 0 non-allowlisted unused locals/parameters (${allowlistedCount} allowlisted).`
);
process.exit(0);
